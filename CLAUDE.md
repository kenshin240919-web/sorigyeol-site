# 근처소리 (내 근처의 모든 소리) 운영 안내

이 폴더는 근처소리(https://koreanearby.com, 2026-11-17 소리결에서 이름 변경) 사이트의 소스입니다. 데시벨·주파수 같은 소리의 원리, 이어폰·소음과 청각 건강, 층간소음·방음·잔향을 공식 자료로 확인해 쉬운 해요체로 풀어 쓰는 정적 사이트입니다. guideruri.com(`D:\guidejung\key\digital-guide-site`)과 같은 방식으로 만들었고, 글은 공유하지 않습니다.

## 구조
- `config.mjs`: 도메인(ORIGIN), 사이트 이름, 필명(AUTHOR, 기본 ‘소리지기’), 이메일, **운영자 이야기(OPERATOR_STORY)**. 도메인이 바뀌면 여기만 고칩니다.
- `guides.mjs`: 모든 글. 새 글은 배열 **맨 앞**에 추가합니다.
  형식: slug, cat('소리의 원리'|'청각과 건강'|'공간과 소리'), icon('wave'|'ear'|'room'), title, desc, time, published/modified/reviewed, lead, note, sections([소제목, 본문], 본문 문단은 `\n\n`), extra(정리표 HTML), faq, sources([이름, URL]).
- `figures.mjs`: 글에 들어가는 그림. `chart()`로 식이나 기준값에서 직접 그린 SVG, 또는 `src: '/images/…png'`로 직접 캡처한 화면. `after`는 몇 번째 소제목 뒤에 넣을지(0부터).
- `shots.mjs`: 데시벨 계산기 화면을 Playwright로 캡처해 `images/`에 저장(미리보기 서버 8799 필요). Playwright는 `D:\guidejung\toss-src\tools\node_modules`를 빌려 씁니다.
- `quality.mjs`: 발행 전 글 품질 검사(`node quality.mjs <slug>`). 자료를 옮겨 읽는 문장 비율(10% 이하), 본문 안 관련 글 링크(2개 이상), note 출처 나열, 출처 수, 분량을 봅니다. slug 없이 실행하면 전체 요약.
- `audit.mjs`: 공개 사이트 점검(`node audit.mjs`) — 깨진 링크·제목·대표 주소·애드센스 코드·ads.txt·사이트맵 누락.
- `tool.js`: 데시벨 계산기(두 소리 합치기, 거리 감쇠, NIOSH 노출 시간).
- `room.js`: 룸 모드 계산기(`/tools/room-modes/`, 축 모드·마디·겹침 표시). 계산기 목록 `/tools/`, 주제 목록 `/topics/`.
- 2026-12-14 애드센스 '가치가 별로 없는 콘텐츠' 거절(ads.txt는 승인) 뒤 같은 틀을 줄임(2026-12-17): 콜론 제목 없앰, 소제목 번호는 화면에서 뺌(build.mjs `head`), note·faq는 비어 있으면 상자를 안 그림, '함께 읽으면 좋은 글'은 본문 링크 → 같은 분류 역링크 → 같은 분류 가까운 날짜 순. 재신청은 사용자가 직접(2027-01 중순 이후 권장).
- 빌드: `node build.mjs && node optimize.mjs` → `dist/` (git에는 안 올림, Actions가 빌드). 페이지·사이트맵(xml·html)·RSS·ads.txt·CNAME·.nojekyll·애드센스 코드가 자동으로 들어갑니다.
- 미리보기: `NO_BASE=1 node optimize.mjs` 뒤 `python -m http.server 8799 --directory dist`

## 배포
- 저장소: kenshin240919-web/sorigyeol-site (**공개**, 키·개인정보 금지). `main`에 push하면 `.github/workflows/pages.yml`이 빌드해 GitHub Pages로 배포합니다.
- 배포 워크플로는 업로드 뒤 30초 기다렸다 배포합니다(2026-11-24 deploy-pages가 방금 올린 결과물을 못 찾아 실패한 문제, guideruri와 같은 해결). 다시 실패하면 Actions에서 다시 실행하고, 계속되면 이 대기 시간을 늘리거나 API로 확인하도록 바꿉니다.
- 주소: https://koreanearby.com (2026-11-17 연결, Cloudflare 구매·DNS). GitHub 주소 kenshin240919-web.github.io/sorigyeol-site 는 이 도메인으로 자동 이동합니다.
- 도메인 설정: config.mjs ORIGIN이 도메인이면 BASE가 비고 CNAME이 생김 → Pages 커스텀 도메인 설정 → Cloudflare DNS: A 레코드 4개(185.199.108.153 / 109 / 110 / 111) + `www` CNAME → `kenshin240919-web.github.io`, 프록시 끔(DNS only) → HTTPS 인증서·강제 적용 확인. **애드센스는 하위 경로 주소를 받지 않음. 도메인을 바꾸면 ads.txt가 새 도메인 루트에 있는지 확인.**

## 매일 자동 발행
- Claude 데스크톱 예약 작업 **`sorigyeol-daily-post`**(**월·수·금 09:00, 실행마다 1편, 하루 1편·주 3편까지** — 2026-12-02 사용자 지시: 횟수를 줄이고 품질을 더 신경 씀. 그전에는 매일 2편). 지시문: `C:\Users\User\.claude\scheduled-tasks\sorigyeol-daily-post\SKILL.md`. 앱이 꺼져 있으면 다음에 켤 때 실행됩니다.
- 품질 기준: 실제로 읽은 공식 자료 3곳 이상(한국 기준이 있는 주제는 한국 자료 포함), 숫자마다 출처 대조, 계산 예시·판단표, 발행 전 자체 검수.
- 오늘 이미 1편이 있거나 이번 주(월~일) 3편이면 발행하지 않습니다. 발행일은 항상 실제 작성일이며 날짜를 앞당기거나 소급하지 않습니다.

## 지킬 것
- 공식·공신력 있는 출처(WHO, NIH/NIDCD, CDC/NIOSH, 질병관리청, 국가법령정보센터, 환경부, 대학·학회)를 직접 읽고 확인한 내용만 씁니다. `sources`에는 실제로 읽은 URL만.
- 경험·측정값·사례를 지어내지 않습니다. 식으로 계산한 값은 ‘계산 예시’라고 밝힙니다.
- 모든 글은 `anthropic-skills:korean-blog-anti-slop` 스킬로 다듬은 뒤 올립니다.
- 기존 글을 고쳐도 `published`·`modified`는 바꾸지 않습니다. 전날로 소급하지 않습니다.
- 애드센스 `ca-pub-1265732107215441`, `ads.txt`, CNAME은 그대로 둡니다. 유료 API는 쓰지 않습니다.

## 애드센스 신청 시점
- guideruri는 글 약 15편, ads.txt 없이 신청해 ‘가치가 별로 없는 콘텐츠’로 거절됐습니다.
- 근처소리는 **글 25~30편**(운영자 이야기는 2026-11-17 넣음)이 쌓이고 서치 콘솔에 색인이 잡힌 뒤 사용자에게 먼저 알리고 신청합니다.
