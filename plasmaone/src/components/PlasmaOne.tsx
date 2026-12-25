/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Adapted from Plasmaone by @Jainil (21st.dev) for the Policy Desk demo.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { searchPolicies, getClarificationMessage, getNoMatchMessage, type PolicyMatch } from '../policy-engine.js';

type SearchResult = { matches: PolicyMatch[]; clarification: string; noMatch: string };

export function PlasmaOne() {
  const [question, setQuestion] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim()) return;
    const context = { hasPhoto };
    const matches = searchPolicies(question, context);
    setResult({
      matches,
      clarification: getClarificationMessage(question, matches, context),
      noMatch: matches.length ? '' : getNoMatchMessage(question),
    });
  }

  useEffect(() => {
    if (result) resultsRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [result]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="p1-page">
        <header className="p1-header">
          <a className="p1-brand" href="#top" aria-label="정책 데스크 처음으로">정책<span>데스크</span></a>
          <nav aria-label="주요 메뉴">
            <a href="#ask">정책 찾기</a>
            <a href="#about">이용 안내</a>
          </nav>
        </header>

        <main id="top">
          <section className="p1-hero" aria-labelledby="hero-title">
            <div className="p1-hero-copy">
              <p className="p1-kicker">교환·반품·환불 안내</p>
              <h1 id="hero-title">쇼핑 후 고민,<br /><span>함께 확인해요.</span></h1>
              <p className="p1-intro">상황을 입력하면 관련 정책과 추가로 확인할 내용을 안내해 드립니다.</p>
              <div className="p1-benefits" aria-label="안내 기능">
                <span>9가지 가상 정책</span>
                <span>정책 원문 근거</span>
                <span>브라우저 안에서 검색</span>
              </div>
            </div>
            <motion.img
              className="p1-character"
              src="./policy-helper.png"
              alt="접은 옷을 들고 있는 상자 모양의 정책 안내 캐릭터"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            />
          </section>

          <section id="ask" className="p1-workspace" aria-labelledby="form-title">
            <div className="p1-workspace-head">
              <div>
                <p className="p1-kicker">정책 검색</p>
                <h2 id="form-title">문의 내용을 적어주세요</h2>
              </div>
              <p>입력한 내용은 외부로 보내지 않습니다.</p>
            </div>
            <form className="p1-form" onSubmit={handleSearch}>
              <div className="p1-field">
                <label htmlFor="question">문의 내용</label>
                <input
                  id="question"
                  type="text"
                  value={question}
                  onChange={event => setQuestion(event.target.value)}
                  placeholder="예: 선물 받은 옷이 작아서 교환하고 싶어요"
                  required
                />
              </div>
              <div className="p1-field">
                <label htmlFor="product-photo">상품 사진 <span>(선택)</span></label>
                <input
                  id="product-photo"
                  type="file"
                  accept="image/*"
                  aria-describedby="photo-help"
                  onChange={event => setHasPhoto(Boolean(event.target.files?.length))}
                />
                <small id="photo-help">사진 내용은 읽거나 저장하지 않고, 선택 여부만 확인합니다.</small>
              </div>
              <button type="submit">관련 정책 찾기 <span aria-hidden="true">↗</span></button>
            </form>
          </section>

          <section ref={resultsRef} className="p1-results" aria-live="polite" aria-labelledby="results-title">
            {result ? (
              <>
                <div className="p1-results-head">
                  <p className="p1-kicker">검색 결과</p>
                  <h2 id="results-title">{result.matches.length ? `관련 정책 ${result.matches.length}개` : '확인할 사항이 있어요'}</h2>
                </div>
                {result.clarification && <p className="p1-clarification">{result.clarification}</p>}
                {result.noMatch && <p className="p1-no-match">{result.noMatch}</p>}
                {result.matches.length > 0 && (
                  <>
                    <div className="p1-answer">
                      <h3>정책 안내</h3>
                      <p className="p1-answer-caption">정책 문구를 그대로 보여드립니다. 조건은 아래 근거에서 확인해 주세요.</p>
                      {result.matches.map(match => (
                        <p key={match.id}>{match.body} <a href={`#policy-${match.id}`}>근거: {match.title}</a></p>
                      ))}
                    </div>
                    <div className="p1-policy-list" aria-label="정책 원문">
                      {result.matches.map(match => (
                        <article id={`policy-${match.id}`} key={match.id}>
                          <h3>{match.title}</h3>
                          <p>{match.body}</p>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="p1-empty">
                <p className="p1-kicker">검색 결과</p>
                <h2 id="results-title">질문을 입력하면 이곳에 정책이 표시됩니다.</h2>
                <p>먼저 위 입력창에 상황을 적고 ‘관련 정책 찾기’를 눌러주세요.</p>
              </div>
            )}
          </section>

          <section id="about" className="p1-about" aria-labelledby="about-title">
            <div>
              <p className="p1-kicker">안내 범위</p>
              <h2 id="about-title">문구를 확인하고,<br />필요한 정보를 더 묻습니다.</h2>
            </div>
            <div>
              <p>가상 쇼핑몰의 정책 문구를 찾아 안내합니다. 실제 주문 접수나 환불 처리는 하지 않습니다.</p>
              <p>사진을 선택해도 이미지 내용은 분석하지 않습니다. 일부 제작 오류 문의에 한해 사진 선택 여부만 판단에 사용합니다.</p>
            </div>
          </section>
        </main>
        <footer className="p1-footer">
          <span>정책데스크</span>
          <span>가상 쇼핑몰 정책 안내 · 실제 주문 처리는 하지 않습니다.</span>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default PlasmaOne;
