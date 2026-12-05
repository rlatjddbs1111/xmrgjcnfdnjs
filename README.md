# 특허로 AI 출원 코치 (실시간 화면공유 감독관)

## 1. 로컬 실행 방법
```bash
npm install
npm run dev
```

## 2. Vercel 무료 배포 방법
1. 이 폴더를 GitHub 저장소에 올리거나 Vercel CLI(`npx vercel`)로 배포합니다.
2. 독립 웹사이트(Top-level window)로 열리면 **[특허로 창 공유 시작]** 버튼이 정상 작동하여 `patent.go.kr` 창을 2.5초마다 실시간 감시합니다.
3. 배포 후 우측 상단 톱니바퀴(설정)에서 Gemini API Key를 입력하거나 Vercel 환경변수에 `VITE_GEMINI_API_KEY`를 등록하세요.
