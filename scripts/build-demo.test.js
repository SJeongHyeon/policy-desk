const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

test("게시 묶음에는 정책 앱과 필요한 자산만 들어간다", () => {
  const root = path.resolve(__dirname, "..");
  execFileSync(process.execPath, [path.join(__dirname, "build-demo.js")], { cwd: root });
  const output = path.join(root, "_site");
  assert.deepEqual(fs.readdirSync(output).sort(),
    ["assets", "index.html", "policy-helper.png"]);
  const assetNames = fs.readdirSync(path.join(output, "assets"));
  assert.equal(assetNames.length, 2);
  const jsAsset = assetNames.find(name => name.endsWith(".js"));
  assert.ok(jsAsset);
  assert.match(fs.readFileSync(path.join(output, "assets", jsAsset), "utf8"),
    /관련 정책을 찾지 못했습니다/);
  const html = fs.readFileSync(path.join(output, "index.html"), "utf8");
  assert.match(html, /lang="ko"/);
  assert.match(html, /정책 데스크/);
  assert.equal(fs.statSync(path.join(output, "policy-helper.png")).size > 0, true);
});
