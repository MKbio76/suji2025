# suji2025

Google Apps Script와 HTML 템플릿으로 학생 설문/앙케이트 결과를 웹으로 보여주는 예시입니다. `src/Code.gs`와 HTML 파일을 Google Apps Script 프로젝트에 붙여넣고, 스프레드시트 ID와 열/행 매핑을 본인의 시트에 맞게 수정하면 됩니다.

## 구성
- `src/Code.gs`: 데이터 로딩, 암호 검증, 설문 상세 조회, PDF 생성, 앙케이트 집계 로직.
- `src/index.html`, `src/styles.html`, `src/scripts.html`: 웹앱 UI 템플릿.
- `src/print.html`: 학생 응답을 PDF로 만들 때 쓰는 템플릿.

## 사용 방법
1. Google Apps Script 프로젝트를 만들고 `Code.gs`에 `src/Code.gs` 내용을 붙여넣습니다.
2. 같은 프로젝트에 HTML 파일(`index`, `styles`, `scripts`, `print`)을 **확장자 없이** 이름 그대로 생성해 `src` 폴더의 내용을 복사합니다. (파일 이름에 `.html`을 붙여 만들면 `styles`를 찾을 수 없다는 오류가 날 수 있습니다.)
3. `CONFIG` 객체에 있는 `spreadsheetId`, `classPasswords`, 설문 블록/행/열 위치, 앙케이트 열(A1 표기)을 실제 시트 구조에 맞게 수정합니다.
4. 배포: "배포 > 새 배포"에서 웹앱을 선택하고 실행 권한을 설정합니다.

## 주요 기능
- 반별 암호(예: 1반=1, 2반=2, 3반=3) 확인 후 입장.
- 학생 설문 카드(학번, 이름, 핵심 가치/키워드/진로/학과/롤모델) 및 상세 Q/A 조회.
- 학생별 응답을 PDF로 내보내기.
- 앙케이트(AT:DK 구간) 집계: 영역별 상위 5명과 학생별 득표 및 투표자 명단 툴팁 표시.

시트 배치가 다르면 `CONFIG.survey`와 `CONFIG.ankete.fields`의 행/열 정보를 조정해 주세요.
