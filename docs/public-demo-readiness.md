# 공개 시연 준비

- 작업 시작 기준: `7c8c356` (`feat/query-coverage`). `feat/public-demo`는 검색·답변·평가 기능 전체를 포함한 이 커밋에 의존한다. 시작 당시 `main`은 `554305a`였다.
- 실행 방식: `plasmaone/`의 React 화면이 기존 `search.js`를 브라우저에서 사용한다. 모델 API와 실제 키는 사용하지 않는다.
- 공개 파일: `node scripts/build-demo.js`가 `_site/`에 빌드된 화면, 정책 검색 코드, 캐릭터 이미지만 준비한다. `docs/`의 질문·평가 기록과 테스트 파일은 공개 시연 묶음에 넣지 않는다.
- 게시 동작: `.github/workflows/publish-demo.yml`은 수동 실행(`workflow_dispatch`)으로만 동작하며 `main`에서만 게시한다. 사용자가 GitHub Pages를 게시할 준비가 되었을 때 직접 실행한다. 코드 push만으로 자동 게시하지 않는다.
- 화면 안내: 가상 쇼핑몰 시연이며 실제 주문 접수·환불 처리를 하지 않는다는 문구를 추가했다. 사진은 내용 분석·저장·전송 없이 선택 여부만 사용한다.

## 로컬 확인

`plasmaone/`에서 `npm ci`와 `npm run dev`를 실행한 뒤 `http://localhost:3000/`에서 화면을 확인한다. 상위 작업 폴더의 `node --test`는 검색·화면·게시 묶음을 검사하고, `node scripts/build-demo.js`는 `_site/`에 필요한 정적 자산만 만든다. `_site/`는 Git에 포함되지 않는다. 빌드 결과의 검색과 근거 링크도 확인한다.

## 실제 공개 전 필요한 단계

1. 공개에 쓸 GitHub 저장소를 결정하고 원격 주소를 연결한다. 현재 로컬 저장소에는 원격 주소가 없다.
2. 이 브랜치의 의존 변경을 기본 브랜치에 반영하고 올린다. 현재 기본 `main`에는 최신 검색·답변 코드가 없다.
3. 저장소 설정의 Pages에서 배포 원본을 **GitHub Actions**로 선택한다.
4. 기본 브랜치에 작업 흐름 파일이 들어간 후 Actions의 `Publish policy demo`에서 **Run workflow**를 직접 실행한다.
5. 실제 URL에서 일반 교환 문의, 사진 없는 제작 오류, 사진 선택 제작 오류, 근거 링크를 확인한다. URL은 저장소가 정해진 후에야 확정된다.

GitHub Pages는 정적 HTML·CSS·JavaScript 게시를 지원한다. 수동 실행 작업 흐름은 기본 브랜치에 있어야 웹 화면에서 실행할 수 있다. GitHub Pages는 가상 교육 시연에 사용할 수 있지만 실제 상거래 사이트 호스팅 용도로 제공되지 않는다. 참고: [Pages 개요](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [게시 원본 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [수동 작업 흐름](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow), [Pages 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
