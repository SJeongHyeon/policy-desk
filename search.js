// 가상 쇼핑몰 운영 정책 초안. 마지막 열은 고객이 쓰는 표현이다.
const policies = [
  ["gift", "선물 주문 교환", "선물 받은 상품은 선물 주문번호로 교환을 신청할 수 있습니다.", ["선물", "선물주문번호", "보내준"]],
  ["size", "사이즈 교환", "수령 후 7일 이내 미착용 의류는 재고가 있는 사이즈로 교환할 수 있습니다.", ["사이즈", "치수", "작아요", "커요", "작아서", "크네요", "헐렁", "작고", "커서", "오버핏"]],
  ["return", "단순 변심 반품", "단순 변심 반품은 수령 후 7일 이내 미사용 상품에 한해 신청할 수 있습니다.", ["변심", "마음이 바뀌", "맘이 바뀌", "맘에 안들", "비슷한", "취향이 달라", "사진보다 이상"]],
  ["fault", "파손·불량 접수", "파손이나 불량은 주문번호와 상품 사진을 첨부해 접수해 주세요.", ["파손", "불량", "찢어", "깨졌", "산산조각", "단추도 떨어", "단추가 떨어", "구멍이 났", "단추가 빠", "누래져", "변색됐"]],
  ["fee", "반품 배송비", "단순 변심 반품 배송비는 3,000원이며 상품 불량으로 반품하면 무료입니다.", ["배송비", "택배비", "반품비", "운임"]],
  ["delay", "판매자 책임 배송 지연 반품·환불", "상점의 실수로 배송이 늦어진 경우에는 상품 수령 후 7일이 지나도 반품·환불할 수 있습니다. 상점의 실수인지 확인이 필요합니다.", ["배송 지연", "배달 지연", "늦게와", "늦게 와", "배송이 늦", "배달이 늦", "배송이 너무 늦", "배송이 너무 오래", "배송 오래", "배달 오래", "발송을 늦", "아직 안와", "아직 안 왔"]],
  ["payment", "환불 소요 기간", "반품 검수 완료 후 영업일 기준 3일 이내에 결제 취소를 요청합니다.", ["환불 기간", "환불 소요", "환불 언제", "언제 환불", "환불하려면 얼마나", "환불까지 얼마나", "환불까지 며칠", "결제 취소", "입금", "승인 취소"]],
  ["cancel", "출고 전 주문 취소", "출고 전에는 주문 내역에서 취소할 수 있습니다. 출고 후에는 반품 접수가 필요합니다.", ["주문 취소", "출고", "발송 전", "출발 전", "준비중", "주문을 철회"]],
  ["custom", "주문 제작 상품", "고객 요청으로 각인한 상품은 단순 변심 교환 또는 반품 대상에서 제외됩니다.", ["각인", "주문 제작", "맞춤", "이름 새긴"]]
];

function normalize(text) {
  return text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

function isGiftReceived(query) {
  return /(선물받|선물로받|선물주문번호|(?:친구|지인|가족|동생|엄마|아빠|어머니|아버지|형|누나|언니|오빠).{0,6}(?:보내준|준))/.test(query);
}

function isCustomProductionIssue(query) {
  return /(커스텀|맞춤|주문제작|각인|이니셜)/.test(query)
    && /(이니셜|문구|각인)/.test(query)
    && /(이상|다르|달라|틀리|틀려|틀렸|잘못)/.test(query);
}

function searchPolicies(question, context = {}) {
  const query = normalize(question);
  const exchangeIntent = /(교환|바꾸|바꿀|바꿔|변경|안맞|맞지않)/.test(query);
  const returnIntent = /(반품|환불|돌려보내|돌려보낼|반송)/.test(query);
  const giftReceived = isGiftReceived(query);
  const customProductionIssue = isCustomProductionIssue(query);
  const matches = policies.map(([id, title, body, terms]) => {
    let score = terms.filter(term => query.includes(normalize(term))).length;
    if (id === "gift" && giftReceived) score = Math.max(score, 1);
    if (id === "gift" && !giftReceived) score = 0;
    if (id === "gift" && !exchangeIntent && !query.includes("환불")) score = 0;
    if (id === "size" && score === 1 && /(사이즈|치수)/.test(query) && !/(작아|작아서|작고|크네|커요|헐렁|안맞|맞지않)/.test(query) && !exchangeIntent) score = 0;
    if (id === "size" && /(작고|커서|오버핏)/.test(query) && !exchangeIntent && score === 1) score = 0;
    if (id === "return" && score === 1 && /(비슷한|사진보다이상)/.test(query) && !returnIntent) score = 0;
    if (id === "return" && customProductionIssue) score = 0;
    if (id === "fault" && /단추.{0,12}빠(져|졌|진)/.test(query)) score = Math.max(score, 1);
    if (id === "fault" && customProductionIssue && context.hasPhoto) score = Math.max(score, 1);
    if (id === "fault" && customProductionIssue && !context.hasPhoto) score = 0;
    if (id === "payment" && /환불.{0,15}얼마나걸리/.test(query)) score = Math.max(score, 1);
    if (id === "delay" && /(판매자|상점).{0,12}(배송|배달|발송).{0,12}늦/.test(query) && returnIntent) score = Math.max(score, 1);
    if (id === "delay" && !returnIntent) score = 0;
    if (id === "custom" && !/(반품|환불|교환|돌려보내|돌려보낼|반송)/.test(query)) score = 0;
    if (id === "custom" && customProductionIssue) score = 0;
    if (id === "cancel" && query.includes("배송준비중")) score = 0;
    if (id === "cancel" && query.includes("출발전") && !/(주문|구매).{0,12}(취소|철회)/.test(query)) score = 0;
    return { id, title, body, score };
  }).filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score);
  // 주문 제작 상품의 예외 조항이 일반적인 단순 변심 반품 조항보다 우선한다.
  return matches.some(result => result.id === "custom")
    ? matches.filter(result => result.id !== "return")
    : matches;
}

function getClarificationMessage(question, matches, context = {}) {
  const query = normalize(question);
  const notes = [];
  if (isGiftReceived(query) && query.includes("환불") && matches.some(match => match.id === "gift")) {
    notes.push("선물 교환 정책은 확인했지만 환불 가능 여부는 현재 정책에 없어 별도 확인이 필요합니다.");
  }
  if (isCustomProductionIssue(query) && !context.hasPhoto && matches.length) {
    notes.push("제작 오류 여부와 상품 사진을 먼저 확인해 주세요.");
  }
  if (matches.some(match => match.id === "cancel") && /(환불비|취소비|수수료)/.test(query)) {
    notes.push("출고 전 주문 취소 비용은 현재 정책에 없어 별도 확인이 필요합니다.");
  }
  if (matches.some(match => match.id === "delay") && matches.some(match => match.id === "fee")) {
    notes.push("판매자 책임 배송 지연 반품의 배송비는 현재 정책에 없어 별도 확인이 필요합니다.");
  }
  return notes.join(" ");
}

function getNoMatchMessage(question) {
  const query = normalize(question);
  if (isCustomProductionIssue(query)) return "주문 당시 요청한 이니셜과 실제 상품이 다른지 확인해 주세요. 주문번호와 상품 사진을 첨부하면 불량 접수 정책을 안내할 수 있습니다.";
  if (query.includes("선물")) return "선물 받은 상품인지, 선물하려고 구매한 상품인지 알려주세요.";
  if (query.includes("주문제작")) return "주문 제작 상품의 구매 방법은 현재 정책에 없습니다.";
  if (query.includes("배송준비중")) return "배송 준비중은 출고 후 상태입니다. 반품 가능 여부를 확인해 주세요.";
  if (/(잘못온|안시켰|안시킨|구매안한)/.test(query)) return "주문 내역과 받은 상품을 확인해 주세요. 현재 정책만으로는 오배송 여부를 판단할 수 없습니다.";
  if (/(받은지|수령|온지)/.test(query) && /(돈|얼마|비용)/.test(query)) return "정확한 상품 수령일과 반품 사유를 알려주세요.";
  if (/(환불|반품)/.test(query)) return "반품·환불 사유를 알려주세요.";
  return "관련 정책을 찾지 못했습니다.";
}

if (typeof module !== "undefined") module.exports = { searchPolicies, getNoMatchMessage, getClarificationMessage, policyCatalog: policies.map(([id, title]) => ({ id, title })) };
