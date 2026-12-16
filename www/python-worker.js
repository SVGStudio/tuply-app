/*
  Tuply : exécution de Python (Pyodide) dans un « worker », à part de l'interface (worker de type « module »).
  Ainsi, un programme qui ne s'arrête jamais (boucle infinie) ne bloque pas l'application :
  l'interface peut arrêter ce worker et en relancer un neuf.
*/
import { loadPyodide } from "./pyodide/pyodide.mjs";

const RUNNER = `
import os, sys, tempfile, traceback

def _tuply_run(src, tests):
    # Chaque exécution part d'un dossier vide : les fichiers d'un essai précédent ne comptent pas.
    os.chdir(tempfile.mkdtemp())
    g = {"__name__": "__main__"}
    try:
        exec(compile(src, "<ton code>", "exec"), g)
    except SyntaxError as e:
        return {"phase": "code", "type": type(e).__name__, "msg": str(e.msg), "line": e.lineno}
    except BaseException as e:
        line = None
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == "<ton code>":
                line = f.lineno
        return {"phase": "code", "type": type(e).__name__, "msg": str(e), "line": line}
    if tests:
        try:
            exec(compile(tests, "<tests>", "exec"), g)
        except AssertionError as e:
            return {"phase": "test", "type": "AssertionError", "msg": str(e), "line": None}
        except BaseException as e:
            return {"phase": "test", "type": type(e).__name__, "msg": str(e), "line": None}
    return None
`;

let runner;
const ready = loadPyodide({ indexURL: new URL("pyodide/", self.location).href }).then((py) => {
  py.runPython(RUNNER);
  runner = { py, run: py.globals.get("_tuply_run") };
  py.setStdin({ error: true });
  postMessage({ type: "ready" });
});

const MAX_OUT = 20000;

self.onmessage = async ({ data }) => {
  await ready;
  const { py, run } = runner;
  let out = "";
  const write = (s) => { if (out.length < MAX_OUT) out += s + "\n"; };
  py.setStdout({ batched: write });
  py.setStderr({ batched: write });
  let err = null;
  try {
    const r = run(data.code, data.tests || "");
    if (r) { err = r.toJs({ dict_converter: Object.fromEntries }); r.destroy(); }
  } catch (e) {
    err = { phase: "code", type: "Error", msg: String((e && e.message) || e), line: null };
  }
  if (out.length >= MAX_OUT) out = out.slice(0, MAX_OUT) + "… (affichage coupé)\n";
  postMessage({ type: "result", id: data.id, out: out.replace(/\n$/, ""), err });
};
