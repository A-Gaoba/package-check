// Tests check-packages.mjs against a pretend registry (ages, downloads, errors) → results.json. node gift/test/run.mjs
import http from "node:http"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const T = path.dirname(fileURLToPath(import.meta.url)), ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
const pk = (d, x = {}) => ({ time: { created: ago(d), modified: ago(0), "1.0.0": ago(d) }, maintainers: [{ name: "sara" }], repository: { url: "git+https://github.com/a/b.git" }, ...x });
const DB = { old: pk(900), fresh: pk(4), young: pk(90), rare: pk(900), norepo: pk(900, { repository: undefined }), held: pk(900, { repository: "npm/security-holder" }), "@co%2Fok": pk(900) }, W = { rare: 12 };
let hits = 0;
const srv = http.createServer((q, r) => { const u = q.url.slice(1), send = (c, j) => { r.writeHead(c, { "content-type": "application/json" }); r.end(JSON.stringify(j)); };
  if (u.startsWith("downloads")) return send(200, { downloads: W[u.split("/").pop()] ?? 90000 });
  if (u.startsWith("pypi/")) { const n = u.split("/")[1]; return n === "pyfresh" ? send(200, { info: { project_urls: { Source: "https://github.com/a/b" }, author: "x" }, releases: { 1: [{ upload_time_iso_8601: ago(2) }] } }) : send(404, {}); }
  if (u === "flaky") return ++hits < 3 ? send(503, {}) : send(200, pk(900)); if (u === "down") return send(500, {});
  return DB[u] ? send(200, DB[u]) : send(404, {}); }).listen(0);
await new Promise((r) => srv.on("listening", r)); const base = `http://127.0.0.1:${srv.address().port}`;
const run = (deps, req) => new Promise((res) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "chk-")); if (deps) fs.writeFileSync(path.join(d, "package.json"), "\uFEFF" + JSON.stringify({ dependencies: deps })); if (req) fs.writeFileSync(path.join(d, "requirements.txt"), req);
  const p = spawn(process.execPath, [path.join(T, "../check-packages.mjs"), d, "--json"], { env: { ...process.env, NPM_REGISTRY: base, NPM_STATS: base, PYPI: base } }); let o = ""; p.stdout.on("data", (x) => (o += x)); p.on("close", (code) => { fs.rmSync(d, { recursive: true }); res({ code, j: JSON.parse(o) }); }); });
const v = (d) => Object.fromEntries(d.map((n) => [n, "1"])), A = await run({ ...v(["old", "fresh", "young", "rare", "norepo", "held", "ghost", "@co/ok", "@co/private", "flaky", "down"]), al: "npm:old@1", loc: "file:x" }, "pyfresh>=1 # c\npyghost\n-r x.txt\n"), B = await run(v(["old"])), D = await run(v(["old", "down"]));
const got = Object.fromEntries(A.j.results.map((r) => [r.name, r.level])), want = { old: "ok", fresh: "red", young: "yellow", rare: "yellow", norepo: "yellow", held: "red", ghost: "red", "@co/ok": "ok", "@co/private": "yellow", flaky: "ok", down: "unknown", pyfresh: "red", pyghost: "red" };
const bad = Object.keys(want).filter((k) => got[k] !== want[k]); if (A.code !== 1 || B.code !== 0 || D.code !== 2) bad.push(`exit ${A.code}/${B.code}/${D.code}`); if (A.j.skipped.length !== 2) bad.push("skipped"); if (Object.keys(got).length !== Object.keys(want).length) bad.push("extra");
fs.writeFileSync(path.join(T, "results.json"), JSON.stringify({ at: new Date().toISOString(), cases: Object.keys(want).length, failed: bad }, null, 1)); console.log(bad.length ? "FAILED " + bad.join(", ") : `${Object.keys(want).length} cases + 3 exit codes: pass`); srv.close(); process.exit(bad.length ? 1 : 0);
