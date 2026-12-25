# 공개 배포 기록

- 작업 시작 기준: `7c8c356` (`feat/query-coverage`). `feat/public-demo`는 검색·답변·평가 기능 전체를 포함한 이 커밋에 의존한다. 시작 당시 `main`은 `554305a`였다.
- 실행 방식: `plasmaone/`의 React 화면이 기존 `search.js`를 브라우저에서 사용한다. 모델 API와 실제 키는 사용하지 않는다.
- 공개 파일: `node scripts/build-demo.js`가 `_site/`에 빌드된 화면, 정책 검색 코드, 캐릭터 이미지만 준비한다. `docs/`의 질문·평가 기록과 테스트 파일은 공개 시연 묶음에 넣지 않는다.
- 게시 동작: `.github/workflows/publish-demo.yml`은 수동 실행(`workflow_dispatch`)으로만 동작하며 `main`에서만 게시한다. 코드 push만으로 자동 게시하지 않는다.
- 화면 안내: 가상 쇼핑몰 시연이며 실제 주문 접수·환불 처리를 하지 않는다는 문구를 추가했다. 사진은 내용 분석·저장·전송 없이 선택 여부만 사용한다.

## 로컬 확인

`plasmaone/`에서 `npm ci`와 `npm run dev`를 실행한 뒤 `http://localhost:3000/`에서 화면을 확인한다. 상위 작업 폴더의 `node --test`는 검색·화면·게시 묶음을 검사하고, `node scripts/build-demo.js`는 `_site/`에 필요한 정적 자산만 만든다. `_site/`는 Git에 포함되지 않는다. 빌드 결과의 검색과 근거 링크도 확인한다.

## 게시 결과

1. 로컬 `main`의 검증된 파일과 같은 트리로 공개용 단일 커밋 `de41386`을 만들었다. 기존 커밋의 일반 이메일 주소를 노출하지 않도록 공개 이력은 새로 시작했다.
2. [공개 저장소](https://github.com/SJeongHyeon/policy-desk)의 `main`에 올리고 Pages 원본을 **GitHub Actions**로 설정했다.
3. [`Publish policy demo` 실행](https://github.com/SJeongHyeon/policy-desk/actions/runs/51779218443)이 의존성 설치, 타입 검사, 89개 회귀 시험, 정적 빌드와 Pages 배포를 통과했다.
4. [공개 URL](https://sjeonghyeon.github.io/policy-desk/)과 캐릭터 이미지는 HTTP 200을 반환했다. 실제 공개 화면에서 사이즈 교환 문의 결과, `#policy-size` 근거 이동, 정책 범위 밖 문의의 확인 안내를 검증했다.

사진 유무에 따른 제작 오류 안내는 로컬 회귀 시험으로 확인했다. 공개 화면에서 파일 선택을 포함한 수동 검증은 아직 기록하지 않았다.

GitHub Pages는 정적 HTML·CSS·JavaScript 게시를 지원한다. 수동 실행 작업 흐름은 기본 브랜치에 있어야 웹 화면에서 실행할 수 있다. GitHub Pages는 가상 교육 시연에 사용할 수 있지만 실제 상거래 사이트 호스팅 용도로 제공되지 않는다. 참고: [Pages 개요](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [게시 원본 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [수동 작업 흐름](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow), [Pages 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
