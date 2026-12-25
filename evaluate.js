const fs = require("node:fs");
const { searchPolicies, policyCatalog } = require("./search.js");

function evaluateCases(data) {
  if (!data || !Array.isArray(data.cases) || data.cases.length === 0) {
    throw new Error("cases에 문의를 1개 이상 넣어주세요.");
  }
  const knownIds = new Set(policyCatalog.map(policy => policy.id));
  return data.cases.map((item, index) => {
    const number = index + 1;
    if (!item || typeof item.question !== "string" || !item.question.trim()) {
      throw new Error(`${number}번 문의의 question이 비어 있습니다.`);
    }
    if (!Array.isArray(item.expected) || item.expected.some(id => typeof id !== "string" || !knownIds.has(id))
        || new Set(item.expected).size !== item.expected.length) {
      throw new Error(`${number}번 문의의 expected에는 중복 없는 정책 ID만 넣어주세요.`);
    }
    if (item.hasPhoto !== undefined && typeof item.hasPhoto !== "boolean") {
      throw new Error(`${number}번 문의의 hasPhoto는 true 또는 false로 적어주세요.`);
    }
    const expected = [...item.expected].sort();
    const actual = searchPolicies(item.question, { hasPhoto: item.hasPhoto === true })
      .map(policy => policy.id).sort();
    return { number, question: item.question, expected, actual,
      pass: JSON.stringify(expected) === JSON.stringify(actual) };
  });
}

function printResults(results) {
  const passed = results.filter(result => result.pass).length;
  console.log(`정책 집합 정확 일치: ${passed}/${results.length}`);
  for (const result of results) {
    const show = ids => ids.length ? ids.join(", ") : "없음";
    console.log(`${result.number}. ${result.pass ? "일치" : "불일치"} | ${result.question}`);
    console.log(`   기대: ${show(result.expected)} | 실제: ${show(result.actual)}`);
  }
  return passed === results.length;
}

if (require.main === module) {
  const path = process.argv[2];
  if (!path || process.argv.length !== 3) {
    console.error("사용법: node evaluate.js <질문 JSON 파일>");
    process.exitCode = 2;
  } else {
    try {
      const data = JSON.parse(fs.readFileSync(path, "utf8"));
      process.exitCode = printResults(evaluateCases(data)) ? 0 : 1;
    } catch (error) {
      console.error(`평가 파일을 확인해 주세요: ${error.message}`);
      process.exitCode = 2;
    }
  }
}

module.exports = { evaluateCases };
