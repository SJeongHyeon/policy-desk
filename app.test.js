const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { searchPolicies, getNoMatchMessage, getClarificationMessage } = require("./search.js");

function makeElement() {
  return {
    children: [],
    textContent: "",
    hidden: false,
    value: "",
    files: [],
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    addEventListener(type, listener) { this.listener = listener; }
  };
}

function makePage() {
  const nodes = Object.fromEntries(
    ["form", "#question", "#product-photo", "#status", "#no-match", "#clarification", "#answer", "#answer-lines", "#results"]
      .map(selector => [selector, makeElement()])
  );
  const document = {
    querySelector(selector) { return nodes[selector]; },
    createElement() { return makeElement(); },
    createTextNode(text) { return { textContent: text }; }
  };
  vm.runInNewContext(fs.readFileSync("app.js", "utf8"),
    { document, searchPolicies, getNoMatchMessage, getClarificationMessage });
  return {
    nodes,
    submit(question, { hasPhoto = false } = {}) {
      nodes["#question"].value = question;
      nodes["#product-photo"].files = hasPhoto ? [{ name: "photo.jpg" }] : [];
      nodes.form.listener({ preventDefault() {} });
    }
  };
}

test("안내 문장마다 해당 정책 원문으로 가는 근거 링크가 있다", () => {
  const page = makePage();
  page.submit("선물 받은 옷이 찢어져서 사이즈 교환하고 반품 배송비도 알려줘");
  const lines = page.nodes["#answer-lines"].children;
  const cards = page.nodes["#results"].children;
  assert.equal(page.nodes["#answer"].hidden, false);
  assert.equal(lines.length, 4);
  assert.equal(cards.length, 4);
  for (let i = 0; i < lines.length; i++) {
    assert.equal(lines[i].children[1].href, `#${cards[i].id}`);
    assert.equal(lines[i].children[0].textContent.trim(), cards[i].children[1].textContent);
  }
});

test("근거가 없으면 이전 답변과 정책 카드를 지우고 확인 안내만 표시한다", () => {
  const page = makePage();
  page.submit("옷이 너무 작아요");
  assert.equal(page.nodes["#answer-lines"].children.length, 1);
  page.submit("안시켰는데 왔네요");
  assert.equal(page.nodes["#answer"].hidden, true);
  assert.equal(page.nodes["#answer-lines"].children.length, 0);
  assert.equal(page.nodes["#results"].children.length, 0);
  assert.equal(page.nodes["#status"].textContent, "확인할 사항이 있어요");
  assert.equal(page.nodes["#no-match"].hidden, false);
  assert.match(page.nodes["#no-match"].textContent, /오배송 여부/);
});

test("선물 환불에는 교환 근거와 환불 확인 안내를 함께 표시한다", () => {
  const page = makePage();
  page.submit("선물받은 상품인데 환불되나요?");
  assert.equal(page.nodes["#answer"].hidden, false);
  assert.equal(page.nodes["#results"].children[0].children[0].textContent, "선물 주문 교환");
  assert.equal(page.nodes["#clarification"].hidden, false);
  assert.match(page.nodes["#clarification"].textContent, /환불 가능 여부/);
});

test("제작 오류는 사진 선택 여부에 따라 확인 안내 또는 불량 접수를 표시한다", () => {
  const page = makePage();
  const question = "커스텀 티셔츠만들기했는데 이니셜이 이상하게 됐어요 다시하든가 반품하고싶어요";
  page.submit(question);
  assert.equal(page.nodes["#answer"].hidden, true);
  assert.equal(page.nodes["#status"].textContent, "확인할 사항이 있어요");
  assert.match(page.nodes["#no-match"].textContent, /상품 사진/);
  page.submit(question, { hasPhoto: true });
  assert.equal(page.nodes["#no-match"].hidden, true);
  assert.equal(page.nodes["#no-match"].textContent, "");
  assert.equal(page.nodes["#answer"].hidden, false);
  assert.equal(page.nodes["#results"].children[0].children[0].textContent, "파손·불량 접수");
  assert.equal(page.nodes["#clarification"].hidden, true);
});

test("다른 문의로 바꾸면 이전 확인 안내를 지운다", () => {
  const page = makePage();
  page.submit("선물받은 상품인데 환불되나요?");
  assert.equal(page.nodes["#clarification"].hidden, false);
  page.submit("옷이 생각보다 너무 오버핏인데 작은걸로 교환가능한가요?");
  assert.equal(page.nodes["#clarification"].hidden, true);
  assert.equal(page.nodes["#clarification"].textContent, "");
});
