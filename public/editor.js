// Code editor: Monaco (the VS Code editor) from a CDN, or a plain text area when offline.
const MONACO = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min";

function loadMonaco() {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("timeout")), 8000);
    const script = document.createElement("script");
    script.src = `${MONACO}/vs/loader.js`;
    script.onerror = () => reject(new Error("offline"));
    script.onload = () => {
      // Browsers refuse cross-origin workers, so wrap the CDN worker in a local one.
      window.MonacoEnvironment = {
        getWorkerUrl: () =>
          "data:text/javascript;charset=utf-8," +
          encodeURIComponent(`self.MonacoEnvironment={baseUrl:"${MONACO}/"};importScripts("${MONACO}/vs/base/worker/workerMain.js");`),
      };
      window.require.config({ paths: { vs: `${MONACO}/vs` } });
      window.require(["vs/editor/editor.main"], () => resolve(window.monaco), reject);
    };
    document.head.append(script);
  });
}

function plainEditor(host, onChange) {
  const area = document.createElement("textarea");
  area.spellcheck = false;
  area.setAttribute("aria-label", "Code editor");
  area.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    area.setRangeText("    ", area.selectionStart, area.selectionEnd, "end");
    onChange(area.value);
  });
  area.addEventListener("input", () => onChange(area.value));
  host.replaceChildren(area);
  return {
    set: (code) => { area.value = code; },
    readOnly: (on) => { area.readOnly = on; },
  };
}

// Returns {set(code, language), readOnly(on)}. onChange fires only for edits made by the user.
async function createEditor(host, onChange) {
  let monaco;
  try {
    monaco = await loadMonaco();
  } catch {
    return plainEditor(host, onChange);
  }
  host.replaceChildren();
  const editor = monaco.editor.create(host, {
    theme: "vs-dark",
    automaticLayout: true,
    minimap: { enabled: false },
    fontSize: 14,
    tabSize: 4,
    scrollBeyondLastLine: false,
  });
  let setting = false;
  editor.onDidChangeModelContent(() => {
    if (!setting) onChange(editor.getValue());
  });
  return {
    set(code, language) {
      setting = true;
      const old = editor.getModel();
      editor.setModel(monaco.editor.createModel(code, language));
      if (old) old.dispose();
      setting = false;
    },
    readOnly: (on) => editor.updateOptions({ readOnly: on }),
  };
}
