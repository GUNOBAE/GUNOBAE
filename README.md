# Geonho Bae · Robotics & Mechatronics

React, TypeScript와 Three.js로 만든 배건호의 로보틱스 포트폴리오입니다. 빌드할 때 한국어 첫 화면을 HTML로 생성합니다. 브라우저에서 언어를 전환하거나 프로젝트를 열 수 있고, 로봇을 선택하면 3D 모델을 불러옵니다.

## 빌드 및 확인

Node.js 22.13 이상과 npm이 필요합니다.

```sh
npm ci
npm test
```

`npm test`는 타입 검사와 사이트 빌드를 실행한 뒤 한국어·영어 프로젝트 설명, 갤러리, 소식, 이미지 경로와 3D 모델을 확인합니다. 빌드만 하려면 `npm run build`를 실행합니다.

로컬에서 확인할 때는 Python 3으로 HTTP 서버를 실행하고 [로컬 미리보기](http://localhost:8000/)를 엽니다. 파일을 직접 열면 브라우저가 모듈과 모델 로딩을 차단할 수 있습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## 내용 수정

| 파일 | 내용 |
| --- | --- |
| `app/page.tsx` | 프로필, 소속, 연락처, 외부 링크 |
| `app/news-data.ts` | 날짜별 소식과 한영 본문 |
| `app/catalog.ts` | 프로젝트 개요, 기술, 미디어, 참고 출처 |
| `app/projects.tsx` | 프로젝트 갤러리와 상세 화면 |
| `app/community.tsx`, `app/community.css`, `public/cv-community.js` | About, 미니 프로젝트, Skills BETA, 방명록, 댓글, 커피 |
| `public/confirmed-support.json` | 입금을 확인한 후원 내역 |
| `app/toolkit.tsx` | 사용 도구 |
| `public/Geonho-Bae-CV.pdf` | 사이트 상단과 하단에서 내려받는 CV |
| `public/Geonho-Bae-Transcript-{KO,EN}.pdf` | About과 Contact에서 사이트 언어에 맞춰 내려받는 비공식 성적표 |
| `public/work/` | 대표 사진과 영상 |
| `public/models/` | 3D 모델 및 미리보기 이미지 |

GitHub Pages용 소식은 `app/news-data.ts`에서 수정한 뒤 다시 빌드합니다. `section`에 대외 활동은 `public`, 개인 프로젝트는 `personal`을 사용합니다. 날짜는 알고 있는 범위에 따라 `YYYY`, `YYYY-MM`, `YYYY-MM-DD` 중 하나로 씁니다. 새 이미지의 경로는 `./work/`처럼 상대 경로로 작성합니다.

## 배포

이 저장소의 `main`은 GitHub 프로필입니다. 사이트 코드는 `portfolio-source`에서 관리합니다. 빌드한 결과물은 `gh-pages`의 루트에 배포합니다.

웹 루트에 `dist/` **안의 파일과 폴더**를 모두 배포합니다. 첫 화면은 `index.html`이며 `.nojekyll`도 함께 둡니다. GitHub Pages에서 사용자 도메인 루트와 저장소 하위 경로를 모두 지원합니다. 소식은 빌드에 포함됩니다. 새 소식에 댓글을 받으려면 커뮤니티 API의 허용 목록에도 게시물 ID를 등록합니다.

## 커뮤니티 운영

방명록, 댓글, 좋아요는 별도 서버에서 처리합니다. 서버에서는 GitHub Pages 운영 주소에서 오는 요청만 추가로 허용합니다. 로컬 미리보기에서는 실제 API에 글을 쓸 수 없습니다. 글을 수정하거나 삭제하려면 작성한 브라우저와 비밀번호가 모두 필요합니다. 관리자 화면은 서버에서 별도로 운영합니다.

커피챗은 작성한 내용을 기기의 메일 앱에 전달합니다. 발신자가 메일 앱에서 직접 전송합니다. 커피 후원은 확인한 금액만 공개합니다. `public/confirmed-support.json` 배열에 `{"approved":true,"currency":"KRW","amount":5000}` 형식으로 최신 항목부터 넣고 다시 배포합니다. 통화는 KRW 또는 EUR로 입력하고 송금자 이름과 입금 메모는 저장하지 않습니다.

프로젝트별 원작과 오픈소스 출처는 상세 화면에서 확인할 수 있습니다. 라이브러리의 라이선스는 `public/THIRD-PARTY.txt`, 글꼴의 라이선스는 `public/fonts/`에 있습니다.

