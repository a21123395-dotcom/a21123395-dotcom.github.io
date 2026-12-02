# 노진영 포트폴리오 사이트

GitHub Pages에 올리면 바로 공개되는 정적 사이트예요. 빌드나 설치는 필요 없어요.

## 올리는 방법 (명령어 없이 웹에서만)

1. github.com에 가입하고 로그인해요.
2. 오른쪽 위 `+` → `New repository`를 눌러요.
3. Repository name에 `내아이디.github.io`를 적어요. 아이디가 `jinyeong`이면 `jinyeong.github.io`예요. 공개(Public)로 두고 만들어요.
4. 만든 저장소 화면에서 `uploading an existing file`을 눌러요.
5. 이 폴더 안의 파일을 전부 끌어다 놓아요. `index.html`, `assets` 폴더, `.nojekyll`이 들어 있어야 해요. 점으로 시작하는 `.nojekyll`이 안 보이면 없어도 돼요.
6. 아래쪽 `Commit changes`를 눌러요.
7. `Settings` → `Pages`로 가서 Source를 `Deploy from a branch`, Branch를 `main`, 폴더를 `/ (root)`로 두고 Save를 눌러요.
8. 1~3분 뒤 `https://내아이디.github.io` 주소로 접속돼요.

한 번에 올릴 수 있는 파일은 100개까지예요. 이 사이트는 파일이 약 50개라 괜찮아요.

## 내용 고치기

- 글, 링크: `index.html`을 GitHub에서 연필 아이콘으로 열어 고쳐요.
- 색: `assets/css/style.css` 맨 위 `--blue`, `--lime`을 바꿔요.
- 전화번호 공개: `index.html`에서 `PHONE`이 들어 있는 주석 줄(`<!-- ... -->`)의 주석 표시를 지워요.
- 이미지를 빼고 싶으면 `index.html`에서 해당 `<img ...>` 줄을 지워요.

## 스크롤 효과

- 스크롤하면 마스코트가 원 → 꽃 → 별 → 하트 등으로 변해요. 코드는 `assets/js/main.js`에 있어요.
- 섹션 요소의 `data-shape` 값(`circle`, `squircle`, `star`, `sparkle`, `flower`, `triangle`, `heart`)과 `data-fill` 값(색)으로 바꿔요.
- 휴대폰의 "동작 줄이기" 설정을 켜면 움직임이 줄어들어요.

## 폰트

Pretendard(SIL OFL)와 Barlow Condensed(SIL OFL)를 `assets/fonts`에 넣어 두었어요. 인터넷 폰트 서버 없이 동작해요.
