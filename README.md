# 업무 다이어리

캘린더(주간) · 메모 · 할 일을 한 곳에서 관리하는 회사 다이어리 웹앱(PWA). 서버·로그인 없이 기기 안에만 저장됩니다.

## GitHub Pages로 올리기
1. GitHub에서 새 저장소를 만든다 (예: `work-diary`, Public).
2. 이 폴더의 파일을 모두 저장소에 올린다 (`index.html`이 맨 위 폴더에 있어야 함).
3. 저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, Branch를 `main` / `(root)`로 저장한다.
4. 1~2분 뒤 `https://<계정>.github.io/work-diary/` 주소가 열린다.

## 설치
- **아이폰**: Safari로 주소를 열고 공유 버튼 → **홈 화면에 추가**
- **안드로이드**: Chrome으로 주소를 열고 메뉴 → **앱 설치** (또는 홈 화면에 추가)

## 참고
- 데이터는 각 기기의 브라우저 저장소(IndexedDB)에 있어서 기기끼리 동기화되지 않습니다.
- 아이폰은 Safari 데이터 정리 시 데이터가 지워질 수 있고, 홈 화면에 추가한 앱은 별도 저장소를 씁니다.
