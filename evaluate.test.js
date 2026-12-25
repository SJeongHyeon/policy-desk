const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateCases } = require("./evaluate.js");

test("검색 결과의 전체 정책 집합을 기대값과 비교한다", () => {
  const results = evaluateCases({ cases: [
    { question: "선물 받은 옷 사이즈를 바꾸고 싶어요", expected: ["size", "gift"] },
    { question: "선물 받은 옷 사이즈를 바꾸고 싶어요", expected: ["gift"] },
    { question: "안시켰는데 왔네요", expected: [] }
  ] });
  assert.deepEqual(results.map(result => result.pass), [true, false, true]);
  assert.deepEqual(results[1].actual, ["gift", "size"]);
});

test("알 수 없는 정책 ID는 평가 전에 오류로 알린다", () => {
  assert.throws(() => evaluateCases({ cases: [
    { question: "옷이 너무 작아요", expected: ["반품 가능 여부"] }
  ] }), /expected/);
});

test("평가 입력에서 사진 선택 여부를 반영한다", () => {
  const question = "커스텀 티셔츠인데 이니셜이 이상하게 됐어요 반품하고싶어요";
  const results = evaluateCases({ cases: [
    { question, expected: [] },
    { question, hasPhoto: true, expected: ["fault"] }
  ] });
  assert.deepEqual(results.map(result => result.pass), [true, true]);
  assert.throws(() => evaluateCases({ cases: [
    { question, hasPhoto: "yes", expected: ["fault"] }
  ] }), /hasPhoto/);
});
