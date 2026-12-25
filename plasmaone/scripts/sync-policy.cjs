const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const source = path.join(root, "search.js");
const output = path.join(root, "plasmaone", "src", "policy-engine.js");
const browserExports = "\nexport { searchPolicies, getClarificationMessage, getNoMatchMessage };\n";
fs.writeFileSync(output, fs.readFileSync(source, "utf8") + browserExports);
console.log("정책 검색 코드를 시연 앱에 연결했습니다.");
