// The Learn pages. Addresses: #learn (patterns), #learn/pattern/<name>, #learn/questions,
// #learn/question/<id> and #learn/complexity. app.js calls route() once at start-up.

const $ = (id) => document.getElementById(id);

const LANGUAGES = { java: "Java", python: "Python", javascript: "JavaScript" };
const learnLink = (...parts) => `#learn${parts.map((x) => `/${encodeURIComponent(x)}`).join("")}`;

let lessons = null; // {pattern: lesson}
let cameFromSummary = false;
let learnPage = 0; // increases with every page, so that a slow answer cannot replace a newer page
const scrollOf = {}; // scroll position per address, for the Back button
history.scrollRestoration = "manual";

async function route() {
  const match = location.hash.match(/^#learn(?:\/([a-z]+))?(?:\/(.+))?$/);
  if (!match) return leaveLearn();
  if ($("learn").hidden) cameFromSummary = !$("summary").hidden;
  const mine = ++learnPage, box = $("learnPage");
  show("learn");
  renderLearnBack();
  for (const a of document.querySelectorAll("#learnNav a")) {
    const section = { pattern: "#learn", question: "#learn/questions" }[match[1]] || location.hash;
    if (a.getAttribute("href") === section) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  try {
    const nodes = await learnContent(match[1] || "", match[2] ? decodeURIComponent(match[2]) : "");
    if (mine !== learnPage) return;
    box.replaceChildren(...nodes);
    if (match[1] === "complexity") setUpLecture(box);
  } catch (e) {
    if (mine !== learnPage) return;
    box.replaceChildren(el("h1", { tabIndex: -1 }, "This page could not be loaded"), el("p", { className: "error-text" }, e.message));
  }
  const title = box.querySelector("h1");
  document.title = `${title.textContent} - Mock DSA Round`;
  title.focus({ preventScroll: true });
  window.scrollTo(0, scrollOf[location.hash] || 0);
}

function leaveLearn() {
  learnPage++;
  document.title = "Mock DSA Round";
  if ($("learn").hidden && (!$("home").hidden || !$("round").hidden || !$("summary").hidden)) return;
  if (round && !round.paused) openRound();
  else if (cameFromSummary) show("summary");
  else renderHome();
  window.scrollTo(0, 0);
}

// Called by app.js when a round ends while a Learn page is open.
function closeLearn() {
  learnPage++;
  document.title = "Mock DSA Round";
  if (location.hash) history.replaceState(null, "", location.pathname);
}

// Called with every tick, so the clock stays visible while reading.
function renderLearnBack() {
  const running = round && !round.paused;
  $("learnBack").textContent = running ? "Back to round" : cameFromSummary ? "Back to results" : "Back to start page";
  const q = running && (isOpen(current()) ? current() : round.questions.find(isOpen));
  $("learnClock").textContent = q ? `${clock(q.left)} left` : "";
}

window.addEventListener("hashchange", route);
window.addEventListener("scroll", () => {
  if (!$("learn").hidden) scrollOf[location.hash] = window.scrollY;
}, { passive: true });
// A followed link starts at the top. Only Back and Forward return to the old position.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#learn"]');
  if (a) delete scrollOf[a.getAttribute("href")];
});
$("learnBack").onclick = () => {
  location.hash = "";
};

// ---------------------------------------------------------------- pages

async function learnContent(page, value) {
  if (page === "complexity") {
    const box = el("div");
    box.innerHTML = LECTURE; // trusted: written in complexity.js
    return [...box.children];
  }
  if (!catalog) await loadCatalog();
  if (!lessons) lessons = await api("lessons", {});
  if (page === "") return patternList();
  if (page === "pattern" && Object.hasOwn(lessons, value)) return patternPage(value);
  if (page === "questions") return questionList();
  if (page === "question") return questionPage(await api("guide", { id: value }));
  throw new Error("There is no page at this address.");
}

const list = (items, tag = "ul") => el(tag, {}, ...items.map((x) => el("li", {}, x)));

const questionRow = (q) =>
  el("li", {}, el("a", { href: learnLink("question", q.id) }, heading(q)), el("span", { className: `diff ${q.difficulty}` }, q.difficulty));

function patternList() {
  return [
    el("h1", { tabIndex: -1 }, "Patterns"),
    el("p", { className: "lead" }, `Most interview questions are variations of ${catalog.patterns.length} patterns. Learn to spot the signal, and the solution follows.`),
    el("ul", { className: "pattern-list" }, ...catalog.patterns.map((name) =>
      el("li", {},
        el("a", { href: learnLink("pattern", name) }, name),
        el("span", {}, lessons[name].signals[0])))),
  ];
}

function patternPage(name) {
  const l = lessons[name];
  const at = catalog.patterns.indexOf(name), before = catalog.patterns[at - 1], after = catalog.patterns[at + 1];
  const example = catalog.questions.find((q) => q.id === l.example);
  const rank = { Easy: 0, Medium: 1, Hard: 2 };
  const questions = catalog.questions.filter((q) => q.patterns.includes(name)).sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
  return [
    el("h1", { tabIndex: -1 }, name),
    el("p", { className: "lead" }, l.idea),
    el("h2", {}, "When to use it"),
    list(l.signals),
    el("h2", {}, "How to apply it"),
    list(l.steps, "ol"),
    el("h2", {}, "Cost"),
    el("p", {}, l.cost),
    el("h2", {}, "Common mistakes"),
    list(l.traps),
    el("h2", {}, "Example: ", el("a", { href: learnLink("question", example.id) }, example.title)),
    codeBox(l.code, l.note),
    el("h2", {}, `Questions with this pattern (${questions.length})`),
    el("ul", { className: "question-list" }, ...questions.map(questionRow)),
    el("nav", { className: "pager", ariaLabel: "More patterns" },
      before ? el("a", { href: learnLink("pattern", before) }, `Previous: ${before}`) : el("span"),
      after ? el("a", { href: learnLink("pattern", after) }, `Next: ${after}`) : el("a", { href: learnLink("complexity") }, "Next: Time and space complexity")),
  ];
}

const search = { text: "", pattern: "" }; // kept while moving between pages

function questionList() {
  const rows = el("ul", { className: "question-list" }), count = el("p", { role: "status" });
  const input = el("input", { type: "search", id: "findQuestion", value: search.text, autocomplete: "off" });
  const select = el("select", { id: "findPattern" }, el("option", { value: "" }, "All patterns"), ...catalog.patterns.map((x) => el("option", { value: x }, x)));
  select.value = search.pattern;
  const draw = () => {
    search.text = input.value;
    search.pattern = select.value;
    const words = search.text.toLowerCase().split(/\s+/).filter(Boolean);
    const found = catalog.questions.filter((q) => {
      const text = `${heading(q)} ${q.difficulty}`.toLowerCase();
      return (!search.pattern || q.patterns.includes(search.pattern)) && words.every((w) => text.includes(w));
    });
    count.textContent = found.length ? `${found.length} question${found.length === 1 ? "" : "s"}` : "No question matches. Try fewer words or another pattern.";
    rows.replaceChildren(...found.map(questionRow));
  };
  input.oninput = select.onchange = draw;
  draw();
  return [
    el("h1", { tabIndex: -1 }, "Questions"),
    el("p", { className: "lead" }, "Every question with several ways to solve it, from the simple idea to the recommended one."),
    el("div", { className: "find" },
      el("div", {}, el("label", { htmlFor: "findQuestion" }, "Name, number or difficulty"), input),
      el("div", {}, el("label", { htmlFor: "findPattern" }, "Pattern"), select)),
    count, rows,
  ];
}

function questionPage(g) {
  // A guide that was open during a round is mentioned in the result.
  const mine = round && round.questions.find((q) => q.problem.id === g.id);
  if (mine && !mine.guide) {
    mine.guide = true;
    save();
  }
  const statement = el("div");
  statement.innerHTML = g.description; // trusted: written in bank/
  const approach = (a, i, best) =>
    el("li", { className: best ? "best" : "" },
      el("h3", {}, `${i + 1}. ${a.name}`, best ? el("span", { className: "tag" }, "Recommended") : null),
      el("p", {}, a.how),
      el("p", { className: "cost" }, a.cost));
  const links = g.patterns.flatMap((x, i) => [i ? ", " : "", el("a", { href: learnLink("pattern", x) }, x)]);
  const onlyJavaScript = !g.code.java;
  return [
    el("h1", { tabIndex: -1 }, heading(g)),
    el("p", {}, el("span", { className: `diff ${g.difficulty}` }, g.difficulty), " ", ...links),
    statement,
    el("div", { className: "example" }, el("div", {}, el("span", {}, "Input: "), g.example.input), el("div", {}, el("span", {}, "Output: "), g.example.output)),
    el("h2", {}, "How to recognise it"),
    el("p", {}, g.cue),
    el("h2", {}, "Ways to solve it"),
    el("ol", { className: "approaches" }, ...g.approaches.map((a, i) => approach(a, i, i === g.approaches.length - 1))),
    el("h2", {}, "Code"),
    codeBox(g.code, g.note),
    onlyJavaScript
      ? el("p", { className: "empty" }, "This solution is only available in JavaScript. For the same pattern in Java and Python, see ",
          el("a", { href: learnLink("pattern", g.patterns[0]) }, g.patterns[0]), ".")
      : null,
    g.number ? el("p", {}, el("a", { href: `https://leetcode.com/problems/${g.id}/`, target: "_blank", rel: "noreferrer" }, "Open on LeetCode")) : null,
  ].filter(Boolean);
}

// Code with one button per language. It starts with the language last used in a round.
function codeBox(code, note) {
  const available = Object.keys(LANGUAGES).filter((l) => code[l]);
  const saved = load(LANGUAGE_KEY, "java");
  const pre = el("pre", { className: "code" }), hint = el("p", { className: "empty" }, note || "");
  const buttons = available.map((l) => el("button", { className: "case", onclick: () => pick(l) }, LANGUAGES[l]));
  const pick = (l) => {
    pre.textContent = code[l];
    hint.hidden = l !== "javascript" || !note;
    buttons.forEach((b, i) => {
      b.classList.toggle("on", available[i] === l);
      b.setAttribute("aria-pressed", String(available[i] === l));
    });
  };
  pick(available.includes(saved) ? saved : available[0]);
  return el("div", { className: "code-box" }, el("div", { className: "cases" }, ...buttons), pre, hint);
}
