document.querySelector("form").addEventListener("submit", event => {
  event.preventDefault();
  const question = document.querySelector("#question").value;
  const hasPhoto = document.querySelector("#product-photo").files.length > 0;
  const matches = searchPolicies(question, { hasPhoto });
  document.querySelector("#status").textContent = matches.length
    ? `관련 정책 ${matches.length}개` : "확인할 사항이 있어요";
  const noMatch = document.querySelector("#no-match");
  noMatch.textContent = matches.length ? "" : getNoMatchMessage(question);
  noMatch.hidden = matches.length > 0;
  const clarification = document.querySelector("#clarification");
  clarification.textContent = getClarificationMessage(question, matches, { hasPhoto });
  clarification.hidden = !clarification.textContent;

  const answer = document.querySelector("#answer");
  const answerLines = document.querySelector("#answer-lines");
  const results = document.querySelector("#results");
  answer.hidden = matches.length === 0;
  answerLines.replaceChildren();
  results.replaceChildren();

  for (const match of matches) {
    const line = document.createElement("p");
    const source = document.createElement("a");
    source.href = `#policy-${match.id}`;
    source.textContent = `근거: ${match.title}`;
    line.append(document.createTextNode(`${match.body} `), source);
    answerLines.append(line);

    const article = document.createElement("article");
    article.id = `policy-${match.id}`;
    const title = document.createElement("h3");
    const body = document.createElement("p");
    title.textContent = match.title;
    body.textContent = match.body;
    article.append(title, body);
    results.append(article);
  }
});
