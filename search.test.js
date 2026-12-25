const test = require("node:test");
const assert = require("node:assert/strict");
const { searchPolicies, getNoMatchMessage, getClarificationMessage } = require("./search.js");

const cases = [
  ["선물 받은 옷 사이즈를 바꾸고 싶어요", ["gift", "size"]],
  ["옷이 너무 작아서 교환하고싶어요", ["size"]],
  ["디자인이 맘에 안들어서 환불하고싶어요", ["return"]],
  ["배달이 너무 늦게와서 환불할래요", ["delay"]],
  ["옷이 너무 크네요 교환해주세요", ["size"]],
  ["이거 환불하려면 얼마나 걸려요?", ["payment"]],
  ["비슷한 옷이 있어서 환불하고싶어요", ["return"]],
  ["배송이 너무 오래걸려서 그냥 환불하고싶네요", ["delay"]],
  ["선물하려고 샀는데 다른걸로 하고싶어요", []],
  ["주문 제작 상품은 어떻게 구매하고 주문하나요", []],
  ["받은 유리컵이 깨졌어요", ["fault"]],
  ["단순 변심 반품 택배비는 얼마예요?", ["return", "fee"]],
  ["옷이 찢어져서 반품 배송비가 궁금해요", ["fault", "fee"]],
  ["각인한 맞춤 상품을 반품하고 싶어요", ["custom"]],
  ["배송이 너무 늦어서 환불 기간이 궁금해요", ["delay", "payment"]],
  ["선물 받은 옷이 찢어져서 사이즈 교환하고 반품 배송비도 알려줘", ["gift", "size", "fault", "fee"]],
  ["반품 택배비는 얼마예요?", ["fee"]],
  ["주문취소 가능한가요?", ["cancel"]],
  ["아직 준비중 뜨던데 취소가능하죠?", ["cancel"]],
  ["받은지 7일 지났는데 돈은 얼마 내야하나요?", []],
  ["배송 준비중인데 취소할 수 있나요?", []],
  ["잘못온거 아니에요?", []],
  ["안시켰는데 왔네요", []],
  ["구매안한옷까지 왔는데요", []],
  ["친구가 보내준 재킷을 다른 색으로 바꿀 수 있나요?", ["gift"]],
  ["받은 바지 허리가 헐렁한데 작은 걸로 변경할 수 있을까요?", ["size"]],
  ["받아 보니 취향이 달라서 돌려보내고 싶어요", ["return"]],
  ["새 접시가 산산조각 나서 왔어요", ["fault"]],
  ["제 변심으로 반송하면 운임을 내나요?", ["return", "fee"]],
  ["상점이 발송을 늦게 해서 수령 일주일 뒤에 돌려보내도 되나요?", ["delay"]],
  ["검수 끝난 뒤 카드 승인 취소는 며칠 걸리나요?", ["payment"]],
  ["아직 물건이 창고에서 안 나갔어요. 주문을 철회할 수 있나요?", ["cancel"]],
  ["이름 새긴 팔찌는 마음에 안 들면 돌려보낼 수 있나요?", ["custom"]],
  ["선물 받은 셔츠가 작고 단추도 떨어졌어요. 바꿀 수 있나요?", ["gift", "size", "fault"]],
  ["이름 새긴 팔찌는 어떻게 구매하나요?", []],
  ["택배 기사가 보내준 옷을 바꿀 수 있나요?", []],
  ["제 취향에 맞는 옷 추천해 주세요", []],
  ["작고 예쁜 옷을 찾고 있어요", []],
  ["친구가 보내준 셔츠를 어떻게 세탁하나요?", []],
  ["오프라인 매장은 어디인가요?", []],
];
for (const [question, expected] of cases) {
  test(question, () => {
    assert.deepEqual(searchPolicies(question).map(item => item.id).sort(), [...expected].sort());
  });
}

test("판매자 책임 배송 지연은 7일 이후에도 허용 조건을 표시한다", () => {
  const matches = searchPolicies("배달이 너무 늦게와서 환불할래요");
  assert.equal(matches[0].id, "delay");
  assert.match(matches[0].body, /상점의 실수/);
  assert.match(matches[0].body, /7일이 지나도/);
});

test("정책 범위 밖이거나 사유가 빠진 문의에는 확인 사항을 안내한다", () => {
  assert.match(getNoMatchMessage("선물하려고 샀는데 다른걸로 하고싶어요"), /선물 받은 상품인지/);
  assert.match(getNoMatchMessage("주문 제작 상품은 어떻게 구매하고 주문하나요"), /현재 정책에 없습니다/);
  assert.match(getNoMatchMessage("그냥 환불할래요"), /사유를 알려주세요/);
  assert.match(getNoMatchMessage("받은지 7일 지났는데 돈은 얼마 내야하나요?"), /수령일과 반품 사유/);
  assert.match(getNoMatchMessage("배송 준비중인데 취소할 수 있나요?"), /출고 후 상태/);
  assert.match(getNoMatchMessage("안시켰는데 왔네요"), /오배송 여부를 판단할 수 없습니다/);
});

const scopeCases = [
  ["비슷한 디자인의 셔츠를 추천해 주세요", []],
  ["선물 받은 셔츠 세탁 방법을 알려주세요", []],
  ["사이즈가 딱 맞는 옷인데 세탁은 어떻게 하나요?", []],
  ["각인 상품 주문을 취소하고 싶어요", []],
  ["배송이 늦긴 했지만 그냥 기다릴게요", []],
  ["디자인이 맘에 안들어서 반품할래요", ["return"]],
  ["친구에게 선물 받은 옷을 교환하고 싶어요", ["gift"]],
  ["옷 사이즈가 맞지 않아 교환하고 싶어요", ["size"]],
  ["비슷한 옷이 이미 있어서 반품할래요", ["return"]],
  ["배송이 늦어서 반품하고 싶어요", ["delay"]],
  ["출고 전에 주문 취소하고 싶어요", ["cancel"]],
  ["각인한 상품인데 단순 변심으로 반품되나요?", ["custom"]],
];
for (const [question, expected] of scopeCases) {
  test(`문의 범위: ${question}`, () => {
    assert.deepEqual(searchPolicies(question).map(item => item.id).sort(), [...expected].sort());
  });
}

const onePassFollowupCases = [
  ["동생이 준 코트를 다른 색상으로 교환할 수 있나요?", ["gift"]],
  ["새로 산 셔츠에 구멍이 났어요. 어디에 접수하나요?", ["fault"]],
  ["반품 검수 끝났는데 환불까지 며칠 걸리나요?", ["payment"]],
  ["판매자가 배송을 잘못 늦춰서 받은 지 10일째인데 반품 가능한가요?", ["delay"]],
  ["택배가 아직 출발 전인데 주문을 취소하고 싶어요", ["cancel"]],
  ["엄마가 보내준 목걸이를 교환하고 싶어요", ["gift"]],
  ["선물로 받은 바지가 너무 커서 교환할래요", ["gift", "size"]],
  ["블라우스 단추가 처음부터 빠져 있었고 반품 배송비도 궁금해요", ["fault", "fee"]],
  ["동생이 준 옷은 어떻게 세탁하죠?", []],
  ["택배 출발 전 위치 알려주세요", []],
  ["화면이 커서 글자가 잘 안 보여요", []],
  ["단추 구멍 크기는 어떻게 재나요?", []],
  ["배송을 늦춰서 죄송해요", []],
];
for (const [question, expected] of onePassFollowupCases) {
  test(`새 표현과 범위: ${question}`, () => {
    assert.deepEqual(searchPolicies(question).map(item => item.id).sort(), [...expected].sort());
  });
}

const userRoundOneFollowupCases = [
  ["옷이 생각보다 너무 오버핏인데 작은걸로 교환가능한가요?", ["size"]],
  ["옷이 사진보다 이상한것같아서 반품하고싶어요", ["return"]],
  ["배송중에 생긴건지는 옷이 누래져있어요", ["fault"]],
  ["저번주에 입으려고 시켰는데 아직 안와서 그냥 환불하고싶어요", ["delay"]],
  ["환불문의 넣었었는데 얼마나 걸리나요", ["payment"]],
  ["오버핏 티셔츠를 추천해 주세요", []],
  ["사진보다 이상한 구도를 추천해 주세요", []],
  ["아직 안와서 배송 조회만 하고 싶어요", []],
  ["환불 문의를 넣고 싶어요", []],
];
for (const [question, expected] of userRoundOneFollowupCases) {
  test(`사용자 문의 표현: ${question}`, () => {
    assert.deepEqual(searchPolicies(question).map(item => item.id).sort(), [...expected].sort());
  });
}

test("선물 환불과 제작 오류의 근거 범위를 구분한다", () => {
  const giftQuestion = "선물받은 상품인데 환불되나요?";
  assert.deepEqual(searchPolicies(giftQuestion).map(item => item.id), ["gift"]);
  assert.match(getClarificationMessage(giftQuestion, searchPolicies(giftQuestion)), /환불 가능 여부/);

  const customQuestion = "커스텀 티셔츠만들기했는데 이니셜이 이상하게 됐어요 다시하든가 반품하고싶어요";
  assert.deepEqual(searchPolicies(customQuestion).map(item => item.id), []);
  assert.match(getNoMatchMessage(customQuestion), /상품 사진/);
  assert.deepEqual(searchPolicies(customQuestion, { hasPhoto: true }).map(item => item.id), ["fault"]);
});

test("사진이 없는 제작 오류에는 불량 표현이 있어도 접수를 확정하지 않는다", () => {
  const question = "각인 이니셜이 잘못돼 불량인 것 같아요. 반품할래요";
  assert.deepEqual(searchPolicies(question).map(item => item.id), []);
  assert.deepEqual(searchPolicies(question, { hasPhoto: true }).map(item => item.id), ["fault"]);
});

test("정책에 없는 비용은 별도 확인을 알린다", () => {
  const cancelQuestion = "아직 출고전이라고 뜨는데 주문취소하면 환불비가 따로 있나요?";
  assert.match(getClarificationMessage(cancelQuestion, searchPolicies(cancelQuestion)), /취소 비용/);
  const delayQuestion = "너무 늦게와서 환불신청했는데 배송비가 따로 들어가나요?";
  assert.match(getClarificationMessage(delayQuestion, searchPolicies(delayQuestion)), /배송비는 현재 정책에 없어/);
});

test("제작 오류에는 단순 변심 정책을 섞지 않는다", () => {
  const question = "각인 이니셜이 틀렸는데 변심 반품이라고 해야 하나요?";
  assert.deepEqual(searchPolicies(question).map(item => item.id), []);
  assert.deepEqual(searchPolicies(question, { hasPhoto: true }).map(item => item.id), ["fault"]);
});
