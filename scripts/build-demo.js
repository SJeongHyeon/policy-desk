const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const app = path.join(root, "plasmaone");
const output = path.join(root, "_site");
const dist = path.join(app, "dist");
const allowedPrevious = new Set(["index.html", "app.js", "search.js", "assets", "policy-helper.png"]);

const npmCli = process.env.npm_execpath || path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
if (fs.existsSync(npmCli)) {
  execFileSync(process.execPath, [npmCli, "run", "build"], { cwd: app, stdio: "inherit" });
} else {
  execFileSync("npm", ["run", "build"], { cwd: app, stdio: "inherit" });
}

if (fs.existsSync(output)) {
  const resolvedRoot = fs.realpathSync(root);
  const resolvedOutput = fs.realpathSync(output);
  if (path.dirname(resolvedOutput) !== resolvedRoot) {
    throw new Error("_site 경로가 프로젝트 밖을 가리킵니다.");
  }
  const extras = fs.readdirSync(output).filter(name => !allowedPrevious.has(name));
  if (extras.length) throw new Error(`_site에 예상하지 않은 파일이 있습니다: ${extras.join(", ")}`);
  fs.rmSync(output, { recursive: true, force: true });
}
fs.cpSync(dist, output, { recursive: true });
console.log("Plasmaone 정책 시연 파일을 _site/에 준비했습니다.");
