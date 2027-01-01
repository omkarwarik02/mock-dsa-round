const LIMIT = 30 * 60 * 1000; // per problem
const ROUND_KEY = "mock-dsa-round";
const HISTORY_KEY = "mock-dsa-history";
const LANGUAGE_KEY = "mock-dsa-language";
const FILTER_KEY = "mock-dsa-filters";


// Small DOM builder. Strings become text nodes, so user data is never parsed as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
}

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));

async function api(route, body) {
  let res;
  try {
    res = await fetch(`/api/${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(catalog && catalog.online ? "The server is not reachable. Try again in a minute." : "The server is not reachable. Check that start.bat is still running.");
  }
  if (res.status === 401) location.reload(); // the login has ended; the round is saved in this browser
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// Some classics are not on LeetCode and have no number.
const heading = (p) => (p.number ? `${p.number}. ${p.title}` : p.title);

const clock = (ms) => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function ask(text, yes, { no = "Cancel", danger = false } = {}) {
  $("confirmText").textContent = text;
  $("confirmYes").textContent = yes;
  $("confirmYes").className = `btn ${danger ? "danger" : "primary"}`;
  $("confirmNo").textContent = no;
  const dialog = $("confirm");
  dialog.returnValue = "no";
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "yes"), { once: true });
  });
}

function show(page) {
  for (const id of ["home", "round", "learn", "summary"]) $(id).hidden = id !== page;
}

// ---------------------------------------------------------------- round state
//
// round = { started, last, paused, active, language, languages, questions: [q, q] }
// q     = { problem, left, solved, expired, submittedOnExpiry, guide, code: {language: text},
//           cases, caseIndex, submissions }

let round = null;
let editor = null;
let ending = false;
const busy = new Set(); // question indexes with a request in flight
const results = [null, null]; // latest result per question, not persisted

const current = () => round.questions[round.active];
const isOpen = (q) => !q.solved && !q.expired;
const codeOf = (q) => q.code[round.language] ?? q.problem.starter[round.language];
const save = () => store(ROUND_KEY, round);

// Charges the time since the last tick to the open problem. Once it is solved or expired, the
// time goes to the other problem, so that the round never takes longer than an hour.
function settle() {
  const now = Date.now();
  let elapsed = Math.max(0, now - round.last);
  round.last = now;
  if (round.paused) return;
  while (elapsed > 0) {
    const q = isOpen(current()) ? current() : round.questions.find(isOpen);
    if (!q) break;
    const used = Math.min(elapsed, q.left);
    q.left -= used;
    elapsed -= used;
    if (q.left <= 0) q.expired = true;
  }
}

function tick() {
  if (!round || ending || round.paused) return;
  settle();
  save();
  round.questions.forEach((q, i) => {
    if (q.expired && !q.submittedOnExpiry && !busy.has(i)) submitExpired(i);
  });
  renderHeader();
  if (!round.questions.some(isOpen) && busy.size === 0 && round.questions.every((q) => q.solved || q.submittedOnExpiry)) {
    endRound();
  }
}

async function submitExpired(i) {
  const q = round.questions[i];
  q.submittedOnExpiry = true;
  if (i === round.active) renderEditor();
  // Untouched starter code is not worth a failed submission.
  if (codeOf(q).trim() !== q.problem.starter[round.language].trim()) await send(i, "submit");
}

// ---------------------------------------------------------------- start page

let catalog = null;
const LISTS = { "": "All questions", asked: "Most asked to freshers", neetcode150: "NeetCode 150", blind75: "Blind 75" };
const filters = { difficulties: ["Easy", "Medium"], list: "", patterns: [], topics: [], ...load(FILTER_KEY, {}) };
const seenIds = () => load(HISTORY_KEY, []).flatMap((h) => h.questions.map((q) => q.id));

// Same rules as matches() in server.js.
const matchesBase = (q) =>
  (!filters.difficulties.length || filters.difficulties.includes(q.difficulty)) && (!filters.list || q.lists[filters.list]);
const matches = (q) =>
  matchesBase(q) &&
  ((!filters.patterns.length && !filters.topics.length) ||
    q.patterns.some((x) => filters.patterns.includes(x)) || q.topics.some((x) => filters.topics.includes(x)));

async function loadCatalog() {
  catalog = await api("catalog", {});
  $("logout").hidden = !catalog.online;
  buildPicker();
}

$("logout").onclick = async () => {
  await api("logout", {});
  location.reload();
};

function buildPicker() {
  const chip = (group, value, label, type) => {
    const input = el("input", { type, name: group, value });
    input.onchange = () => {
      if (type === "radio") filters[group] = value;
      else filters[group] = input.checked ? [...filters[group], value] : filters[group].filter((x) => x !== value);
      store(FILTER_KEY, filters);
      renderPicker();
    };
    return el("label", { className: "chip" }, input, label, el("span"));
  };
  $("difficulties").replaceChildren(...["Easy", "Medium", "Hard"].map((x) => chip("difficulties", x, x, "checkbox")));
  $("lists").replaceChildren(...Object.entries(LISTS).map(([id, label]) => chip("list", id, label, "radio")));
  $("patterns").replaceChildren(...catalog.patterns.map((x) => chip("patterns", x, x, "checkbox")));
  $("topics").replaceChildren(...catalog.topics.map((x) => chip("topics", x, x, "checkbox")));
}

function renderPicker() {
  const count = {
    difficulties: (x) => catalog.questions.filter((q) => q.difficulty === x).length,
    list: (x) => catalog.questions.filter((q) => !x || q.lists[x]).length,
    patterns: (x) => catalog.questions.filter((q) => matchesBase(q) && q.patterns.includes(x)).length,
    topics: (x) => catalog.questions.filter((q) => matchesBase(q) && q.topics.includes(x)).length,
  };
  for (const input of $("picker").querySelectorAll("input")) {
    const { name, value } = input, n = count[name](value);
    input.checked = name === "list" ? filters.list === value : filters[name].includes(value);
    input.parentElement.querySelector("span").textContent = n;
    input.parentElement.classList.toggle("none", n === 0);
  }
  const seen = new Set(seenIds()), pool = catalog.questions.filter(matches);
  const fresh = pool.filter((q) => !seen.has(q.id)).length;
  $("matchCount").textContent = pool.length < 2
    ? `${pool.length === 1 ? "Only 1 question matches" : "No questions match"}. A round needs 2, so select more patterns, topics or difficulties.`
    : `${pool.length} questions match${fresh < pool.length ? `, ${fresh} of them new to you` : ""}.`;
  $("start").disabled = pool.length < 2;
  const focus = [...new Set([...filters.patterns, ...filters.topics])];
  $("chosenDifficulty").textContent = filters.difficulties.length % 3 ? ["Easy", "Medium", "Hard"].filter((x) => filters.difficulties.includes(x)).join(", ") : "Any";
  $("chosenList").textContent = LISTS[filters.list];
  $("chosenFocus").textContent = focus.length > 4 ? `${focus.slice(0, 3).join(", ")} and ${focus.length - 3} more` : focus.join(", ") || "Everything mixed";
  $("clear").hidden = !focus.length;
}

$("picker").onsubmit = (e) => e.preventDefault();
$("clear").onclick = () => {
  filters.patterns = [];
  filters.topics = [];
  store(FILTER_KEY, filters);
  renderPicker();
};

async function renderHome() {
  const history = load(HISTORY_KEY, []);
  $("history").hidden = !history.length;
  const solved = history.flatMap((h) => h.questions).filter((q) => q.solved).length;
  $("record").textContent = `${solved} of ${history.length * 2} questions solved in ${history.length} round${history.length === 1 ? "" : "s"}.`;
  // A paused round stays here until it is resumed or aborted.
  $("newRound").hidden = Boolean(round);
  $("resumeCard").hidden = !round;
  if (round) {
    $("pausedList").replaceChildren(...round.questions.map((q) =>
      el("li", {}, heading(q.problem), el("b", {}, q.solved ? "Solved" : q.expired ? "Time up" : `${clock(q.left)} left`))));
  }
  const cell = (q) => el("td", {}, `${q.title} `, el("span", { className: "empty" }, `${q.solved ? "solved" : "not solved"}${q.guide ? " with guide" : ""}, ${clock(q.used)}`));
  $("history").querySelector("tbody").replaceChildren(
    ...history.slice(0, 20).map((h) =>
      el("tr", {},
        el("td", {}, new Date(h.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })),
        ...h.questions.map(cell),
        el("td", {}, `${h.questions.filter((q) => q.solved).length}/2`))));
  show("home");
  $("homeError").textContent = $("homeStatus").textContent = "";
  try {
    if (!catalog) {
      $("start").disabled = true;
      await loadCatalog();
    }
    renderPicker();
  } catch (e) {
    $("homeError").textContent = e.message;
  }
}

$("start").onclick = async () => {
  $("start").disabled = true;
  $("homeError").textContent = $("homeStatus").textContent = "";
  try {
    const data = await api("round", { seen: seenIds(), filters });
    const saved = load(LANGUAGE_KEY, "");
    round = {
      started: Date.now(),
      last: Date.now(),
      paused: false,
      active: 0,
      languages: data.languages,
      language: data.languages.some((l) => l.id === saved) ? saved : data.languages[0].id,
      questions: data.problems.map((problem) => ({
        problem,
        left: LIMIT,
        solved: false,
        expired: false,
        submittedOnExpiry: false,
        code: {},
        cases: problem.examples.map((e) => [...e.args]),
        caseIndex: 0,
        submissions: [],
      })),
    };
    results.fill(null);
    save();
    await openRound();
  } catch (e) {
    $("homeError").textContent = e.message;
  }
  $("start").disabled = false;
};

// ---------------------------------------------------------------- round page

async function openRound() {
  ending = false;
  show("round");
  $("language").replaceChildren(...round.languages.map((l) => el("option", { value: l.id }, l.name)));
  $("language").value = round.language;
  renderQuestion();
  tick();
  if (!editor) {
    $("editor").textContent = "";
    editor = await createEditor($("editor"), (code) => {
      if (!round || current().expired) return;
      current().code[round.language] = code;
      save();
    });
  }
  if (round) renderEditor();
}

function renderHeader() {
  const tabs = $("tabs");
  if (!tabs.children.length) {
    round.questions.forEach((_, i) => {
      tabs.append(el("button", { onclick: () => switchTo(i) }, `Problem ${i + 1}`, el("b")));
    });
  }
  round.questions.forEach((q, i) => {
    const tab = tabs.children[i];
    tab.className = "qtab";
    tab.classList.toggle("on", i === round.active);
    tab.classList.toggle("solved", q.solved);
    tab.classList.toggle("locked-tab", q.expired && !q.solved);
    tab.classList.toggle("low", isOpen(q) && q.left < 5 * 60 * 1000);
    tab.setAttribute("aria-current", String(i === round.active));
    tab.querySelector("b").textContent = q.solved ? "Solved" : q.expired ? "Time up" : clock(q.left);
  });
  $("total").textContent = clock(round.questions.filter(isOpen).reduce((sum, q) => sum + q.left, 0));
  const waiting = busy.has(round.active), { paused } = round;
  $("run").disabled = $("submit").disabled = paused || waiting || current().expired;
  for (const tab of tabs.children) tab.disabled = Boolean(paused);
  $("pause").textContent = paused ? "Resume" : "Pause";
  $("paused").hidden = !paused;
  $("work").hidden = Boolean(paused);
  if (!$("learn").hidden) renderLearnBack();
}

function switchTo(i) {
  if (i === round.active) return;
  settle();
  round.active = i;
  save();
  renderQuestion();
  renderEditor();
}

function renderQuestion() {
  const p = current().problem;
  const box = $("description");
  const statement = el("div");
  statement.innerHTML = p.description; // trusted: written in problems.js
  const limits = el("ul");
  limits.innerHTML = p.constraints.map((c) => `<li>${c}</li>`).join("");
  box.replaceChildren(
    el("h2", {}, heading(p)),
    el("span", { className: `diff ${p.difficulty}` }, p.difficulty),
    statement,
    ...p.examples.flatMap((e, i) => [
      el("strong", {}, `Example ${i + 1}`),
      el("div", { className: "example" },
        el("div", {}, el("span", {}, "Input: "), p.params.map(([name], j) => `${name} = ${e.args[j]}`).join(", ")),
        el("div", {}, el("span", {}, "Output: "), e.output),
        e.note ? el("div", { className: "note" }, el("span", {}, "Explanation: "), e.note) : null),
    ]),
    el("strong", {}, "Constraints"),
    limits);
  box.scrollTop = 0;
  selectLeft("description");
  renderSubmissions();
  renderTestcases();
  renderResult();
  selectConsole("testcase");
  renderHeader();
}

function renderEditor() {
  if (!editor) return;
  const q = current();
  editor.set(codeOf(q), round.language);
  editor.readOnly(q.expired);
  $("locked").hidden = !q.expired;
  $("reset").disabled = q.expired;
}

$("language").onchange = () => {
  round.language = $("language").value;
  store(LANGUAGE_KEY, round.language);
  save();
  renderEditor();
};

$("reset").onclick = async () => {
  if (!(await ask("Replace your code for this problem with the starter code?", "Reset code"))) return;
  if (!round || current().expired) return;
  delete current().code[round.language];
  save();
  renderEditor();
};

$("guide").onclick = async () => {
  const q = current();
  const text = "Open the guide? It shows the full solution. The clock keeps running, and your result will note that you opened it.";
  if (!q.guide && !(await ask(text, "Open guide"))) return;
  if (round) location.hash = learnLink("question", q.problem.id);
};

function selectLeft(name) {
  for (const b of document.querySelectorAll("[data-left]")) {
    b.classList.toggle("on", b.dataset.left === name);
    $(b.dataset.left).hidden = b.dataset.left !== name;
  }
}
function selectConsole(name) {
  for (const b of document.querySelectorAll("[data-console]")) {
    b.classList.toggle("on", b.dataset.console === name);
    $(b.dataset.console).hidden = b.dataset.console !== name;
  }
}
for (const b of document.querySelectorAll("[data-left]")) b.onclick = () => selectLeft(b.dataset.left);
for (const b of document.querySelectorAll("[data-console]")) b.onclick = () => selectConsole(b.dataset.console);

// ---------------------------------------------------------------- testcases and results

function renderTestcases() {
  const q = current();
  const select = (i) => {
    q.caseIndex = i;
    save();
    renderTestcases();
  };
  $("testcase").replaceChildren(
    el("div", { className: "cases" },
      ...q.cases.map((_, i) => el("button", { className: `case${i === q.caseIndex ? " on" : ""}`, onclick: () => select(i) }, `Case ${i + 1}`)),
      q.cases.length < 10
        ? el("button", { className: "case", onclick: () => { q.cases.push([...q.cases[q.caseIndex]]); select(q.cases.length - 1); } }, "+ Add")
        : null,
      q.cases.length > 1
        ? el("button", { className: "case", onclick: () => { q.cases.splice(q.caseIndex, 1); select(Math.max(0, q.caseIndex - 1)); } }, "Remove")
        : null),
    ...q.problem.params.map(([name], j) => {
      const id = `arg-${j}`;
      const area = el("textarea", { id, value: q.cases[q.caseIndex][j], rows: 1, spellcheck: false });
      area.oninput = () => {
        q.cases[q.caseIndex][j] = area.value;
        save();
      };
      return el("div", { className: "field" }, el("label", { htmlFor: id }, `${name} =`), area);
    }));
}

const field = (name, text, bad) =>
  el("div", { className: "field" }, el("div", { className: "name" }, name), el("pre", { className: bad ? "bad" : "" }, text));

function renderResult() {
  const r = results[round.active];
  const box = $("result");
  if (busy.has(round.active)) return box.replaceChildren(el("p", { className: "empty" }, "Running your code…"));
  if (!r) return box.replaceChildren(el("p", { className: "empty" }, "Run your code to see the result here."));
  if (r.failed) return box.replaceChildren(el("p", { className: "error-text" }, r.failed));

  const detail = r.kind === "submit" || r.verdict !== "Accepted" ? `${r.passed} / ${r.total} testcases passed` : "";
  const title = el("p", { className: `verdict ${r.verdict}` }, r.verdict,
    el("small", {}, [detail, r.verdict === "Accepted" ? `Runtime ${r.runtime} ms` : ""].filter(Boolean).join(", ")));
  if (r.error) return box.replaceChildren(title, el("pre", { className: "bad" }, r.error));

  const index = Math.min(r.shown || 0, r.cases.length - 1);
  const c = r.cases[index];
  if (!c) return box.replaceChildren(title);
  box.replaceChildren(
    title,
    r.kind === "run"
      ? el("div", { className: "cases" }, ...r.cases.map((x, i) =>
          el("button", {
            className: `case ${x.verdict === "Accepted" ? "pass" : "fail"}${i === index ? " on" : ""}`,
            onclick: () => { r.shown = i; renderResult(); },
          }, `Case ${i + 1}`)))
      : "",
    ...(c.error ? [el("pre", { className: "bad" }, c.error), el("br")] : []),
    ...c.input.map((a) => field(`${a.name} =`, a.value)),
    ...(c.stdout ? [field("Stdout", c.stdout)] : []),
    ...(c.output !== undefined ? [field("Output", c.output, c.verdict !== "Accepted")] : []),
    field("Expected", c.expected));
}

async function send(i, kind) {
  if (busy.has(i)) return;
  const mine = round;
  const q = mine.questions[i];
  const { language } = mine;
  const code = codeOf(q);
  busy.add(i);
  if (i === round.active) {
    selectConsole("result");
    renderResult();
    renderHeader();
  }
  let r;
  try {
    r = await api(kind, { id: q.problem.id, language, code, cases: q.cases });
    r.kind = kind;
    if (kind === "submit") {
      q.submissions.unshift({
        verdict: r.verdict, passed: r.passed, total: r.total, runtime: r.runtime,
        language, code, at: LIMIT - q.left,
      });
      if (r.verdict === "Accepted") q.solved = true;
    }
  } catch (e) {
    r = { failed: e.message };
  }
  busy.delete(i);
  if (round !== mine) return; // the round was ended while this was running
  results[i] = r;
  save();
  if (i === round.active) {
    renderResult();
    renderSubmissions();
  }
  renderHeader();
}

$("run").onclick = () => send(round.active, "run");
$("submit").onclick = () => send(round.active, "submit");

document.addEventListener("keydown", (e) => {
  if (!round || $("round").hidden || $("confirm").open || !(e.ctrlKey || e.metaKey)) return;
  const button = e.key === "Enter" ? $("submit") : e.key === "'" ? $("run") : null;
  if (!button) return;
  e.preventDefault();
  e.stopPropagation();
  if (!button.disabled) button.click();
}, true);

function renderSubmissions() {
  const q = current();
  const name = (id) => round.languages.find((l) => l.id === id).name;
  if (!q.submissions.length) {
    return $("submissions").replaceChildren(el("p", { className: "empty" }, "No submissions yet."));
  }
  const view = el("div", { id: "subCode" });
  $("submissions").replaceChildren(
    ...q.submissions.map((s) =>
      el("button", { className: "sub", onclick: () => view.replaceChildren(field("Code", s.code)) },
        el("b", { className: s.verdict }, s.verdict),
        el("span", {}, `${s.passed}/${s.total} passed`),
        el("span", {}, name(s.language)),
        el("span", {}, `at ${clock(s.at)}`))),
    view);
}

// ---------------------------------------------------------------- end of round

$("finish").onclick = async () => {
  const unsolved = round.questions.filter((q) => !q.solved).length;
  const text = unsolved
    ? `End the round now? ${unsolved === 1 ? "One problem is" : "Both problems are"} not solved yet, and code you have not submitted will not count.`
    : "End the round and see the solutions?";
  if ((await ask(text, "End round")) && round) endRound();
};

function pause() {
  settle();
  if (!round.questions.some(isOpen)) return tick(); // time ran out just now
  round.paused = true;
  save();
  renderHeader();
  $("resume").focus();
}

async function resume() {
  round.last = Date.now();
  round.paused = false;
  save();
  await openRound();
}

$("pause").onclick = () => (round.paused ? resume() : pause());
$("resume").onclick = $("resumeHome").onclick = resume;
$("leave").onclick = renderHome;

// Throws the round away: no history entry and no solutions.
async function abortRound() {
  const yes = await ask("Abort this round? Your code and remaining time are deleted, nothing is added to your past rounds, and you will not see the solutions.",
    "Abort round", { no: "Keep round", danger: true });
  if (!yes || !round) return;
  round = null;
  localStorage.removeItem(ROUND_KEY);
  $("tabs").replaceChildren();
  await renderHome();
  window.scrollTo(0, 0);
  $("homeStatus").textContent = "Round aborted.";
}
$("abort").onclick = $("abortHome").onclick = abortRound;

async function endRound() {
  if (ending) return;
  ending = true;
  settle();
  if ($("confirm").open) $("confirm").close();
  const done = round;
  round = null;
  localStorage.removeItem(ROUND_KEY);
  const history = load(HISTORY_KEY, []);
  history.unshift({
    date: done.started,
    questions: done.questions.map((q) => ({ id: q.problem.id, title: q.problem.title, solved: q.solved, guide: Boolean(q.guide), used: LIMIT - q.left })),
  });
  store(HISTORY_KEY, history.slice(0, 50));
  $("tabs").replaceChildren();
  closeLearn();

  $("score").textContent = `You solved ${done.questions.filter((q) => q.solved).length} of 2 problems.`;
  let reviews = [];
  try {
    reviews = await api("review", { ids: done.questions.map((q) => q.problem.id) });
  } catch (e) {
    $("score").textContent += ` Solutions could not be loaded: ${e.message}`;
  }
  $("reviews").replaceChildren(...done.questions.map((q, i) => {
    const p = q.problem, v = reviews[i], best = q.submissions.find((s) => s.verdict === "Accepted") || q.submissions[0];
    const code = best ? best.code : codeFor(done, q);
    return el("section", { className: "review" },
      el("h2", {}, heading(p)),
      el("p", { className: `verdict ${q.solved ? "Accepted" : ""}` }, q.solved ? "Solved" : "Not solved",
        el("small", {}, `${clock(LIMIT - q.left)} used, ${q.submissions.length} submission${q.submissions.length === 1 ? "" : "s"}` +
          (best && !q.solved ? `, last one passed ${best.passed}/${best.total}` : "") + (q.guide ? ", guide opened" : ""))),
      ...(v ? [
        el("p", {}, el("strong", {}, "Patterns and topics: "), v.topics.join(", ")),
        el("p", {}, el("strong", {}, "Approach: "), v.approach),
        el("p", {}, el("strong", {}, "Complexity: "), v.complexity),
      ] : []),
      el("details", {}, el("summary", {}, "Your code"), el("pre", {}, code)),
      v ? el("details", {}, el("summary", {}, "Reference solution (JavaScript)"), el("pre", {}, v.code)) : null,
      el("p", {}, el("a", { href: learnLink("question", p.id) }, "See other ways to solve it")),
      p.number ? el("p", {}, el("a", { href: `https://leetcode.com/problems/${p.id}/`, target: "_blank", rel: "noreferrer" }, "Open on LeetCode")) : null);
  }));
  show("summary");
  window.scrollTo(0, 0);
}

const codeFor = (r, q) => q.code[r.language] ?? q.problem.starter[r.language];

$("again").onclick = renderHome;

// ---------------------------------------------------------------- resizable panels

for (const bar of document.querySelectorAll(".split")) {
  bar.onpointerdown = (e) => {
    bar.setPointerCapture(e.pointerId);
    bar.classList.add("drag");
  };
  bar.onpointermove = (e) => {
    if (!bar.hasPointerCapture(e.pointerId)) return;
    const horizontal = bar.dataset.split === "x";
    const box = (horizontal ? $("work") : $("rightCol")).getBoundingClientRect();
    const share = horizontal ? (e.clientX - box.left) / box.width : (box.bottom - e.clientY) / box.height;
    const size = `${Math.min(80, Math.max(15, share * 100))}%`;
    if (horizontal) $("left").style.width = size;
    else $("console").style.height = size;
  };
  bar.onpointerup = () => bar.classList.remove("drag");
}

// ---------------------------------------------------------------- start-up

setInterval(tick, 500);
round = load(ROUND_KEY, null);
route();
