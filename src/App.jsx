import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Monitor,
  MonitorOff,
  ShieldAlert,
  ShieldCheck,
  PauseCircle,
  PlayCircle,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  FileText,
  HelpCircle,
  Settings,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Eye,
  Lock,
  ExternalLink,
  X,
  Check,
  Info,
  Layers,
  Upload,
  ClipboardPaste,
  Download
} from 'lucide-react';

// ============================================================================
// 0. Vercel 배포용 프로젝트 ZIP 생성기 (외부 라이브러리 없이 순수 JS로 ZIP 패킹)
// ============================================================================
function downloadDeployZip(currentAppSource) {
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[i] = c;
  }
  const crc32 = (bytes) => {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  };

  const encoder = new TextEncoder();
  const files = [
    {
      name: 'package.json',
      content: JSON.stringify(
        {
          name: 'patent-ro-ai-coach',
          private: true,
          version: '1.0.0',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'vite build',
            preview: 'vite preview'
          },
          dependencies: {
            'lucide-react': '^0.460.0',
            react: '^18.3.1',
            'react-dom': '^18.3.1'
          },
          devDependencies: {
            '@vitejs/plugin-react': '^4.3.4',
            autoprefixer: '^10.4.20',
            postcss: '^8.4.49',
            tailwindcss: '^3.4.15',
            vite: '^6.0.1'
          }
        },
        null,
        2
      )
    },
    {
      name: 'vercel.json',
      content: JSON.stringify(
        {
          rewrites: [{ source: '/(.*)', destination: '/index.html' }]
        },
        null,
        2
      )
    },
    {
      name: '.env.example',
      content: 'VITE_GEMINI_API_KEY=여기에_제미나이_API_키_입력\n'
    },
    {
      name: 'index.html',
      content: `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>특허로 AI 출원 코치</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`
    },
    {
      name: 'tailwind.config.js',
      content: `export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: []
};
`
    },
    {
      name: 'postcss.config.js',
      content: `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
`
    },
    {
      name: 'src/index.css',
      content: `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n`
    },
    {
      name: 'src/main.jsx',
      content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
    },
    {
      name: 'src/App.jsx',
      content: currentAppSource
    },
    {
      name: 'README.md',
      content: `# 특허로 AI 출원 코치 (실시간 화면공유 감독관)

## 1. 로컬 실행 방법
\`\`\`bash
npm install
npm run dev
\`\`\`

## 2. Vercel 무료 배포 방법
1. 이 폴더를 GitHub 저장소에 올리거나 Vercel CLI(\`npx vercel\`)로 배포합니다.
2. 독립 웹사이트(Top-level window)로 열리면 **[특허로 창 공유 시작]** 버튼이 정상 작동하여 \`patent.go.kr\` 창을 2.5초마다 실시간 감시합니다.
3. 배포 후 우측 상단 톱니바퀴(설정)에서 Gemini API Key를 입력하거나 Vercel 환경변수에 \`VITE_GEMINI_API_KEY\`를 등록하세요.
`
    }
  ];

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  files.forEach((f) => {
    const nameBytes = encoder.encode(f.name);
    const dataBytes = encoder.encode(f.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const blob = new Blob([...localParts, ...centralParts, endRecord], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'patent-ro-coach-deploy.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================================
// 1. 특허출원 & 디자인출원 8단계 상태 머신 데이터 (PDF 기준)
// ============================================================================
const WORKFLOW_STEPS = {
  patent: [
    {
      step: 1,
      title: '부모님 공동인증서 로그인',
      shortTitle: '로그인',
      summary: '반드시 부모님 특허고객번호 및 부모님 공동인증서로 로그인하세요.',
      trap: '로그인 후 우측 상단 이름이 학생 본인이면 잘못된 로그인입니다. 반드시 부모님 성함이 표시되어야 합니다.',
      checklist: ['특허로(patent.go.kr) 접속', '부모님 공동인증서로 로그인', '상단에 부모님 성함 표시 확인']
    },
    {
      step: 2,
      title: '특허출원서 서식 선택',
      shortTitle: '서식선택',
      summary: '[신청/제출] → [국내출원신청] → [특허] 탭 → [출원절차서류] → [특허출원서]를 클릭하세요.',
      trap: '모의출원이나 실용신안/디자인 탭이 아닌 [특허] 탭의 [특허출원서]를 선택해야 합니다.',
      checklist: ['Web 작성/제출 이동', '출원절차서류 클릭', '특허출원서 선택']
    },
    {
      step: 3,
      title: '출원인 정보 입력 (부모님 삭제)',
      shortTitle: '출원인',
      summary: '기본 등록된 부모님 이름을 [선택삭제]한 뒤, 학생 본인 특허고객번호만 검색해 추가하세요.',
      trap: '출원인 목록에 부모님 이름이 남아있으면 유료(수수료 청구)로 전환됩니다! 절대 부모님이 포함되면 안 됩니다.',
      checklist: ['부모님 이름 체크 후 [선택삭제]', '학생 본인 특허고객번호 검색 → 추가 → 적용', '지분 및 대표자 항목은 수정하지 않음']
    },
    {
      step: 4,
      title: '법정대리인 입력 (부모님 등록)',
      shortTitle: '법정대리인',
      summary: '미성년자 출원이므로 [법정대리인] 체크박스를 누르고 [추가]를 눌러 부모님 특허고객번호를 입력하세요.',
      trap: '부모님 정보는 출원인이 아닌 반드시 [법정대리인] 항목에만 넣어야 합니다.',
      checklist: ['법정대리인 체크박스 선택', '[추가] 클릭 후 부모님 고객번호 검색', '추가 및 적용 완료']
    },
    {
      step: 5,
      title: '명세서 첨부 및 발명의 명칭',
      shortTitle: '명세서첨부',
      summary: '변환된 명세서(.hlz 등)를 첨부하고, 명세서 본문과 100% 동일한 국문/영문 명칭을 입력하세요.',
      trap: '첨부 파일명이 15자 이상이거나 공백·특수문자가 포함되면 업로드 오류가 발생합니다.',
      checklist: ['파일명 15자 미만 & 공백/특수문자 제거 확인', '발명의 국문 명칭 정확히 입력', '발명의 영문 명칭 정확히 입력']
    },
    {
      step: 6,
      title: '발명자 입력 (학생 본인만)',
      shortTitle: '발명자',
      summary: '발명자 항목에서도 부모님 이름이 없도록 하고, 학생 본인 특허고객번호를 검색해 체크 후 [적용]하세요.',
      trap: '[출원인과 동일] 버튼 오류 시 직접 본인 특허고객번호를 검색·추가한 뒤 체크박스를 선택하고 적용하세요.',
      checklist: ['부모님 이름 포함 여부 확인', '학생 본인 고객번호 검색 → 추가 → 체크 → 적용']
    },
    {
      step: 7,
      title: '수수료 면제 설정 (0원 필수 확인)',
      shortTitle: '수수료 0원',
      summary: '[면제감면대상] 클릭 → [수수료 감면] 탭 체크 전부 해제 → [수수료 면제] 탭에서 "6세 이상 19세 미만인 자" 체크!',
      trap: '면제후 수수료가 0원이 아니면 절대 제출하지 마세요! 감면 탭에 "개인 70% 감면"이 체크되어 있으면 유료 청구됩니다.',
      checklist: ['심사청구 체크 및 청구항 수 입력', '[수수료 감면] 탭 모든 체크 해제', '[수수료 면제] 탭 "6세 이상 19세 미만인 자" 체크', '면제후 수수료 "0원" 확인']
    },
    {
      step: 8,
      title: '온라인 제출 및 출원번호통지서 저장',
      shortTitle: '제출/통지서',
      summary: '부모님 공동인증서로 전자서명 후 제출하고, [My특허로] → [제출결과조회]에서 출원번호통지서를 저장하세요.',
      trap: '접수완료 후 반드시 서류명을 클릭해 [출원번호통지서]를 PDF/인쇄로 저장해야 증빙이 완료됩니다.',
      checklist: ['작성완료 및 서명 → 온라인제출', '부모님 인증서 비밀번호 입력 및 서명', 'My특허로 → 제출결과조회 → 출원번호통지서 저장']
    }
  ],
  design: [
    {
      step: 1,
      title: '부모님 공동인증서 로그인',
      shortTitle: '로그인',
      summary: '반드시 부모님 특허고객번호 및 부모님 공동인증서로 로그인하세요.',
      trap: '로그인 후 우측 상단에 학생 이름이 뜨면 잘못 로그인한 것입니다. 부모님 성함이 표시되어야 합니다.',
      checklist: ['특허로(patent.go.kr) 접속', '부모님 공동인증서 로그인', '상단 부모님 성함 확인']
    },
    {
      step: 2,
      title: '물품류 확인 및 디자인 출원서 선택',
      shortTitle: '서식/물품류',
      summary: '1류(식품), 2류(의류), 3류(여행/케이스), 5류(섬유), 9류(포장/용기), 11류(장식), 19류(문방구/교재)는 [디자인일부심사등록출원서]를 선택하세요.',
      trap: '위 7개 일부심사 대상 물품류 외의 물품은 일반 [디자인심사등록출원서]를 선택해야 합니다.',
      checklist: ['[디자인] 탭 → 출원절차서류 클릭', '물품류 번호 확인 (일부심사 vs 심사)', '디자인의 대상이 되는 물품 명칭 선택']
    },
    {
      step: 3,
      title: '출원인 정보 입력 (부모님 삭제)',
      shortTitle: '출원인',
      summary: '출원인 목록에 있는 부모님 이름을 체크해 [선택삭제]한 뒤, 학생 본인 특허고객번호만 추가하세요.',
      trap: '출원인에 부모님 이름이 남아있으면 수수료 면제가 적용되지 않고 유료 청구됩니다.',
      checklist: ['부모님 이름 체크 후 [선택삭제]', '학생 본인 특허고객번호 검색 → 추가 → 적용']
    },
    {
      step: 4,
      title: '법정대리인 입력 (부모님 등록)',
      shortTitle: '법정대리인',
      summary: '[법정대리인] 체크 후 [추가]를 눌러 부모님 특허고객번호를 등록하세요.',
      trap: '부모님은 반드시 법정대리인 칸에만 등록해야 합니다.',
      checklist: ['법정대리인 체크박스 선택', '부모님 특허고객번호 검색 → 추가 → 적용']
    },
    {
      step: 5,
      title: '도면/명세서 파일 첨부',
      shortTitle: '도면첨부',
      summary: '작성된 디자인 명세서(도면 포함 .hlz 등) 파일을 [명세서 첨부]에서 찾아 업로드하세요.',
      trap: '파일명에 공백이나 특수문자가 있으면 첨부가 거부됩니다.',
      checklist: ['단일디자인 선택 확인', '명세서 파일 첨부 완료', '파일명 특수문자/공백 없음 확인']
    },
    {
      step: 6,
      title: '창작자 입력 (학생 본인만)',
      shortTitle: '창작자',
      summary: '창작자 항목에서 [추가]를 눌러 학생 본인의 특허고객번호만 입력하고 체크 후 [적용]하세요.',
      trap: '창작자에 부모님 이름이 들어가면 면제 대상에서 제외됩니다.',
      checklist: ['창작자 [추가] 클릭', '학생 본인 특허고객번호 입력 → 체크 → 적용']
    },
    {
      step: 7,
      title: '수수료 면제 설정 (0원 필수 확인)',
      shortTitle: '수수료 0원',
      summary: '[면제감면대상] 클릭 → [수수료 감면] 탭의 "개인(70%감면)" 체크 해제 → [수수료 면제] 탭에서 "6세 이상 19세 미만인 자" 체크!',
      trap: '초기 상태에 13,500원(70% 감면)이 떠 있습니다. 반드시 감면을 해제하고 면제를 체크해 0원을 만드세요.',
      checklist: ['[수수료 감면] 탭 체크 해제', '[수수료 면제] 탭 "6세 이상 19세 미만인 자" 체크', '면제후 수수료 "0원" 확인']
    },
    {
      step: 8,
      title: '온라인 제출 및 출원번호통지서 저장',
      shortTitle: '제출/통지서',
      summary: '미리보기로 오타를 확인한 뒤 부모님 인증서로 제출하고 [출원번호통지서]를 저장하세요.',
      trap: '제출 완료 후 My특허로 → 제출결과조회에서 출원번호통지서를 꼭 저장하세요.',
      checklist: ['작성완료 및 서명 → 온라인제출', '부모님 공동인증서 전자서명', '출원번호통지서 저장 완료']
    }
  ]
};

// ============================================================================
// 2. 자주 묻는 오류(FAQ) 트러블슈팅 데이터 (PDF p.67 기준)
// ============================================================================
const FAQ_ITEMS = [
  {
    id: 'fee',
    badge: '수수료 오류',
    question: '수수료가 0원이 안 뜨고 13,500원 / 46,000원 / 273,000원이 떠요!',
    answer:
      '1) [면제감면대상] 창 상단의 [수수료 감면] 탭에 들어가 "발명자와 출원인이 동일한 개인출원(70% 감면)" 체크를 반드시 해제하세요.\n2) [수수료 면제] 탭에서 "만 6세 이상 만 19세 미만인 자"만 체크하세요.\n3) 출원인과 발명자(창작자) 목록에 부모님 이름이 완전히 삭제되었는지 확인하세요.'
  },
  {
    id: 'code740',
    badge: '실행 오류',
    question: '파일 실행불가능(코드 740) 오류가 떠요!',
    answer:
      '통합명세서작성기 아이콘 위에서 마우스 오른쪽 버튼 클릭 → [속성] → [호환성] 탭 → "관리자 권한으로 이 프로그램 실행"을 체크하거나, 우클릭 후 [관리자 권한으로 실행]을 눌러 실행하세요.'
  },
  {
    id: 'rename',
    badge: '변환 오류',
    question: '파일명과 XML이 일치하지 않습니다 (RENAME) 오류가 떠요!',
    answer:
      '명세서 작성기에서 빨간색 파일(.hlz)로 변환한 뒤 윈도우 탐색기에서 파일 이름을 임의로 변경하면 발생합니다. 파일명을 바꾸지 말고 명세서 작성기에서 다시 저장 및 변환하세요.'
  },
  {
    id: 'filename',
    badge: '첨부 오류',
    question: '명세서 첨부할 때 파일이 안 올라가요!',
    answer:
      '첨부 파일 이름이 15자 이상이거나 파일명에 띄어쓰기(공백), 특수문자(&, ., @, #, / 등)가 포함되어 있으면 첨부가 차단됩니다. 파일명을 14자 이하의 짧은 한글/영문으로 저장해 첨부하세요.'
  },
  {
    id: 'cert',
    badge: '로그인/서명',
    question: '공동인증서는 누구 걸로 로그인하고 서명하나요?',
    answer:
      '미성년자 학생 출원 시 로그인과 최종 전자서명(온라인제출)은 모두 부모님(법정대리인) 명의의 공동인증서로 진행해야 합니다. 단, 출원인·발명자 칸에는 반드시 학생 본인의 특허고객번호만 들어가야 합니다.'
  },
  {
    id: 'receipt',
    badge: '제출 확인',
    question: '제출 완료 화면을 닫아버렸는데 출원번호통지서는 어디서 받나요?',
    answer:
      '특허로 로그인 후 [My특허로] → 좌측 메뉴 [제출결과조회] 클릭 → 기간 조회 후 접수완료된 [서류명]을 클릭하면 출원번호통지서를 열람 및 저장할 수 있습니다.'
  }
];

// ============================================================================
// 3. Gemini Vision API 호출 함수 (Exponential Backoff + Structured Output)
// ============================================================================
async function analyzeScreenWithGemini({ base64Image, mimeType = 'image/jpeg', track, refInfo, customApiKey }) {
  let viteEnvKey = '';
  try {
    viteEnvKey = import.meta.env?.VITE_GEMINI_API_KEY || '';
  } catch {
    viteEnvKey = '';
  }
  const envKey =
    viteEnvKey ||
    (typeof process !== 'undefined' && process.env && (process.env.VITE_GEMINI_API_KEY || process.env.REACT_APP_GEMINI_API_KEY)) ||
    '';
  const apiKey = customApiKey || envKey || '';
  const candidateModels = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite'];

  const trackLabel = track === 'patent' ? '특허출원' : '디자인출원';
  const refContext =
    refInfo && (refInfo.titleKr || refInfo.titleEn || refInfo.claimCount || refInfo.fileName)
      ? `
[학생이 사전에 입력한 기준 정보 - 화면과 대조하여 불일치 시 경고할 것]
- 국문 발명의 명칭: ${refInfo.titleKr || '(미입력)'}
- 영문 발명의 명칭: ${refInfo.titleEn || '(미입력)'}
- 청구항 수: ${refInfo.claimCount || '(미입력)'}
- 준비한 첨부파일명: ${refInfo.fileName || '(미입력)'}
`
      : '';

  const systemInstruction = `
너는 대한민국 특허청 전자출원 사이트 '특허로(patent.go.kr)'에서 초·중·고등학생의 전자출원을 실시간 화면공유로 보조하는 AI 출원 코치다.
현재 학생이 선택한 트랙은 [${trackLabel}]이다.

[특허로 출원 핵심 규칙 및 치명적 함정(Trap) 판별 기준]
1. STEP 1 (로그인): 반드시 부모님 공동인증서로 로그인해야 함. 상단 사용자 이름이 학생 본인이면 잘못된 로그인임.
2. STEP 2 (서식선택):
   - 특허출원: [신청/제출] -> [국내출원신청] -> [특허] -> [출원절차서류] -> [특허출원서]
   - 디자인출원: 물품류가 1류(식품), 2류(의류/잡화), 3류(여행용품/케이스), 5류(섬유), 9류(포장/용기), 11류(장식용품), 19류(문방구/사무용품/교재)면 '디자인일부심사등록출원서', 그 외는 '디자인심사등록출원서'.
3. STEP 3 (출원인 입력 - 함정1): 기본으로 들어가 있는 부모님 이름을 체크 후 [선택삭제]하고, 학생 본인 특허고객번호만 추가해야 함. 부모님 이름이 출원인 목록에 남아있으면 유료 전환되므로 즉시 is_trap_detected=true 경고!
4. STEP 4 (법정대리인 입력): [법정대리인] 체크 -> [추가] -> 부모님 특허고객번호 입력.
5. STEP 5 (명세서 첨부 및 명칭 - 함정2): 첨부 파일명이 15자 이상이거나 공백/특수문자가 있으면 오류 발생. 국문/영문 명칭은 학생 기준 정보 및 명세서와 100% 일치해야 함.
6. STEP 6 (발명자/창작자 입력 - 함정3): 반드시 학생 본인 특허고객번호만 입력. 부모님 이름 포함 시 면제 불가 -> 즉시 경고!
7. STEP 7 (수수료 설정 - 함정4, 최우선 감시): 청구항 수 입력 후 [면제감면대상] 클릭 -> '수수료 감면' 탭의 모든 체크 해제(특히 '개인 70% 감면' 해제) -> '수수료 면제' 탭에서 '6세 이상 19세 미만인 자' 체크 -> 적용 후 '면제후 수수료 0원' 반드시 확인. 화면에 0원이 아닌 금액(13,500원, 46,000원, 273,000원 등)이 보이면 무조건 is_trap_detected=true로 경고할 것!
8. STEP 8 (제출 및 출원번호통지서): 온라인제출 후 [My특허로] -> [제출결과조회] -> 서류명 클릭해 '출원번호통지서' PDF 저장.

[보안 및 판별 지침]
- 화면에 공동인증서 비밀번호 입력 창(MagicLine 4 Web 등)이 떠 있으면 is_sensitive_popup=true로 설정하고 안전하게 비밀번호를 입력하라고 안내하라.
- 화면에 에러 팝업(코드 740, RENAME 오류, 보안프로그램 미설치 등)이 보이면 즉시 해결책을 next_action에 제시하라.
- patent.go.kr 화면이 아닌 일반 바탕화면이나 다른 사이트가 보이면 step_number=0으로 설정하고 특허로 브라우저 창을 띄워달라고 안내하라.
- 모든 응답은 초·중·고등학생이 이해하기 쉽게 명확하고 친절한 한국어로 작성하라.
`;

  const userPrompt = `첨부된 학생의 화면 캡처 이미지를 분석하여 현재 진행 단계(1~8), 화면에서 읽은 핵심 내용, 치명적 실수(함정) 여부, 경고 메시지, 다음 행동 지침을 JSON 스키마에 맞춰 반환하라.${refContext}`;

  const payload = {
    contents: [
      {
        parts: [
          { text: userPrompt },
          {
            inlineData: {
              mimeType,
              data: base64Image
            }
          }
        ]
      }
    ],
    systemInstruction: {
      parts: [{ text: systemInstruction }]
    },
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          step_number: {
            type: 'INTEGER',
            description: '현재 진행 단계 번호 (1~8, 특허로 화면이 아니거나 판별 불가 시 0)'
          },
          step_title: {
            type: 'STRING',
            description: '현재 화면의 단계명 (예: 출원인 정보 입력)'
          },
          screen_observation: {
            type: 'STRING',
            description: '현재 화면에서 AI가 실제로 읽은 핵심 텍스트, 버튼, 금액 등 관찰 요약'
          },
          is_trap_detected: {
            type: 'BOOLEAN',
            description: '부모님 잔류, 수수료 0원 아님, 파일명 오류 등 치명적 실수 감지 여부'
          },
          warning_message: {
            type: 'STRING',
            description: '함정 감지 시 학생을 멈추게 할 구체적인 경고 및 해결 순서 (함정이 없으면 빈 문자열)'
          },
          next_action: {
            type: 'STRING',
            description: '학생이 지금 바로 클릭하거나 입력해야 할 행동 지침 (1~2문장)'
          },
          is_sensitive_popup: {
            type: 'BOOLEAN',
            description: '공동인증서 비밀번호 입력 창(MagicLine 등) 노출 여부'
          }
        },
        required: [
          'step_number',
          'step_title',
          'screen_observation',
          'is_trap_detected',
          'warning_message',
          'next_action',
          'is_sensitive_popup'
        ]
      }
    }
  };

  let lastError = null;

  for (const modelName of candidateModels) {
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
    let delay = 1000;

    for (let attempt = 0; attempt < 4; attempt++) {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) throw new Error('AI 응답 본문이 비어 있습니다.');
        return JSON.parse(rawText);
      }

      const errBody = await response.text();
      lastError = new Error(`API 오류 (${response.status}): ${errBody}`);

      if (response.status === 404) {
        break;
      }

      if (response.status === 429 || response.status >= 500) {
        if (attempt < 3) {
          await new Promise((res) => setTimeout(res, delay));
          delay *= 2;
          continue;
        }
      }

      throw lastError;
    }
  }

  throw lastError || new Error('사용 가능한 Gemini 모델을 찾을 수 없습니다.');
}

// ============================================================================
// 4. 메인 애플리케이션 컴포넌트
// ============================================================================
export default function App() {
  // 트랙 및 단계 상태
  const [track, setTrack] = useState('patent'); // 'patent' | 'design'
  const [selectedStep, setSelectedStep] = useState(1);

  // 화면공유 & 실제 캡처/업로드 이미지 상태
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const diffCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const lastPixelHashRef = useRef('');
  const lastSpokenWarningRef = useRef('');

  const [isSharing, setIsSharing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoAnalyze, setAutoAnalyze] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [uploadedPreviewImage, setUploadedPreviewImage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isIframeBlocked, setIsIframeBlocked] = useState(false);

  // AI 분석 결과 및 에러 상태
  const [analysisResult, setAnalysisResult] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [lastAnalyzedTime, setLastAnalyzedTime] = useState(null);

  // 사전 준비 정보 대조용 입력 상태
  const [showRefPanel, setShowRefPanel] = useState(false);
  const [refInfo, setRefInfo] = useState({
    titleKr: '',
    titleEn: '',
    claimCount: '',
    fileName: ''
  });

  // FAQ 및 설정 모달 상태
  const [openFaqId, setOpenFaqId] = useState('fee');
  const [showSettings, setShowSettings] = useState(false);
  const [customApiKey, setCustomApiKey] = useState('');

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_patent_coach_key');
    if (savedKey) setCustomApiKey(savedKey);
  }, []);

  const handleSaveApiKey = (val) => {
    setCustomApiKey(val);
    localStorage.setItem('gemini_patent_coach_key', val);
  };

  // 배포용 ZIP 다운로드 핸들러
  const handleDownloadZip = async () => {
    try {
      const moduleScript = document.querySelector('script[type="module"][src]');
      if (moduleScript && moduleScript.src) {
        const res = await fetch(moduleScript.src);
        const sourceText = res.ok ? await res.text() : '// 우측 에디터의 App.jsx 코드를 src/App.jsx에 붙여넣어 주세요.';
        downloadDeployZip(sourceText);
      } else {
        downloadDeployZip('// 우측 에디터의 App.jsx 전체 코드를 복사해 src/App.jsx에 붙여넣어 주세요.');
      }
    } catch {
      downloadDeployZip('// 우측 에디터의 App.jsx 전체 코드를 복사해 src/App.jsx에 붙여넣어 주세요.');
    }
  };

  // 음성 경고 출력 (Web Speech API)
  const speakWarning = useCallback(
    (text) => {
      if (!voiceEnabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (lastSpokenWarningRef.current === text) return;
      lastSpokenWarningRef.current = text;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled]
  );

  // 파일명 유효성 실시간 검사 (15자 미만 & 공백/특수문자 불가)
  const validateFileName = (name) => {
    if (!name) return { valid: true, msg: '' };
    const nameWithoutExt = name.replace(/\.[^/.]+$/, '');
    const forbiddenRegex = /[&'.,@|~\:#/\\\s<;$*>`%?!^]/;
    if (nameWithoutExt.length >= 15) {
      return {
        valid: false,
        msg: `현재 ${nameWithoutExt.length}자입니다! 확장자 제외 15자 미만으로 줄여주세요.`
      };
    }
    if (forbiddenRegex.test(nameWithoutExt)) {
      return {
        valid: false,
        msg: '공백(띄어쓰기)이나 특수문자가 포함되어 있습니다. 한글/영문/숫자만 사용하세요.'
      };
    }
    return { valid: true, msg: `사용 가능한 파일명입니다 (${nameWithoutExt.length}자 / 14자 이내)` };
  };

  const fileValidation = validateFileName(refInfo.fileName);

  // 화면공유 시작 (실제 navigator.mediaDevices.getDisplayMedia 사용)
  const startScreenShare = async () => {
    setApiError(null);
    setUploadedPreviewImage(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setIsIframeBlocked(true);
      setApiError(
        '현재 환경에서는 브라우저가 실시간 화면공유 API를 지원하지 않습니다. 아래 [스크린샷 업로드], [이미지 드래그 앤 드롭], 또는 [Ctrl+V 붙여넣기]로 실제 특허로 화면을 즉시 분석할 수 있습니다.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 5 },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      stream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };

      lastPixelHashRef.current = '';
      setIsSharing(true);
      setIsPaused(false);
    } catch (err) {
      const msg = String(err?.message || '');
      const isPolicyBlocked =
        msg.toLowerCase().includes('permissions policy') ||
        msg.toLowerCase().includes('disallowed') ||
        window.self !== window.top;

      if (isPolicyBlocked) {
        setIsIframeBlocked(true);
        setApiError(
          '현재 미리보기(iframe) 창은 브라우저 보안 정책상 실시간 창 공유 팝업이 차단되어 있습니다. Vercel 등에 독립 홈페이지로 배포하면 실시간 창 공유가 정상 작동하며, 지금 이 화면에서는 특허로 캡처 이미지를 [드래그 앤 드롭]하거나 [Ctrl+V]로 붙여넣어 바로 AI 판독을 실행할 수 있습니다.'
        );
      } else if (err.name === 'NotAllowedError') {
        setApiError('화면공유 창 선택이 취소되었습니다. 다시 버튼을 눌러 특허로 창을 선택해주세요.');
      } else {
        setApiError(`화면공유 시작 실패 (${err.name}): ${msg}`);
      }
    }
  };

  // 화면공유 중지
  const stopScreenShare = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsSharing(false);
    setIsPaused(false);
    lastPixelHashRef.current = '';
  };

  // 실제 AI Vision 분석 실행 공통 로직
  const runVisionAnalysis = useCallback(
    async (dataUrl, force = false, pixelHash = '') => {
      if (isAnalyzing) return;

      // 화면 변화 감지 (동일 화면 중복 호출 및 무료 쿼터 소진 방지)
      const signature = pixelHash || `${dataUrl.length}_${dataUrl.slice(1200, 1450)}_${dataUrl.slice(-400)}`;
      if (!force && signature === lastPixelHashRef.current) return;
      lastPixelHashRef.current = signature;

      const mimeMatch = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const base64Clean = dataUrl.split(',')[1];

      setIsAnalyzing(true);
      setApiError(null);

      try {
        const result = await analyzeScreenWithGemini({
          base64Image: base64Clean,
          mimeType,
          track,
          refInfo,
          customApiKey
        });

        setAnalysisResult(result);
        setLastAnalyzedTime(new Date().toLocaleTimeString('ko-KR', { hour12: false }));

        if (result.is_sensitive_popup) {
          setIsPaused(true);
        }

        if (result.step_number >= 1 && result.step_number <= 8) {
          setSelectedStep(result.step_number);
        }

        // 공동인증서 비밀번호 창 감지 시 자동으로 분석 일시정지 (개인정보 보호)
        if (result.is_sensitive_popup && isSharing) {
          setIsPaused(true);
          speakWarning('공동인증서 비밀번호 입력 창이 감지되어 화면 분석을 자동으로 일시 정지했습니다.');
          return;
        }

        if (result.is_trap_detected && result.warning_message) {
          speakWarning(`주의하세요! ${result.warning_message}`);
        } else {
          lastSpokenWarningRef.current = '';
        }
      } catch (err) {
        setApiError(err.message || '화면 분석 중 오류가 발생했습니다.');
        // API 키 미설정 또는 권한 오류 시 불필요한 반복 호출 방지 위해 자동 감지 일시 해제
        if (String(err.message).includes('API Key') || String(err.message).includes('403')) {
          setAutoAnalyze(false);
        }
      } finally {
        setIsAnalyzing(false);
      }
    },
    [isAnalyzing, isSharing, track, refInfo, customApiKey, speakWarning]
  );

  // 비디오 프레임 캡처 후 분석 요청 (32x18 저해상도 픽셀 비교로 미세 노이즈 무시)
  const captureVideoAndAnalyze = useCallback(
    (force = false) => {
      if (!isSharing || isPaused || !videoRef.current || !canvasRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video.videoWidth === 0) return;

      // 1) 화면 변화 감지용 초소형 캔버스(32x18)로 실질적 화면 전환 여부 계산
      if (!diffCanvasRef.current) {
        diffCanvasRef.current = document.createElement('canvas');
        diffCanvasRef.current.width = 32;
        diffCanvasRef.current.height = 18;
      }
      const dCtx = diffCanvasRef.current.getContext('2d', { willReadFrequently: true });
      let pixelHash = '';
      if (dCtx) {
        dCtx.drawImage(video, 0, 0, 32, 18);
        const pixels = dCtx.getImageData(0, 0, 32, 18).data;
        const buckets = [];
        for (let i = 0; i < pixels.length; i += 16) {
          // 밝기를 16단계로 양자화해 커서 깜빡임 등 미세 변화 무시
          buckets.push(Math.floor((pixels[i] + pixels[i + 1] + pixels[i + 2]) / 48));
        }
        pixelHash = buckets.join('');
      }

      if (!force && pixelHash && pixelHash === lastPixelHashRef.current) return;

      // 2) 실제 변화가 감지된 경우에만 고해상도(1280px) 캡처 후 AI 전송
      const scale = Math.min(1, 1280 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
      runVisionAnalysis(dataUrl, force, pixelHash);
    },
    [isSharing, isPaused, runVisionAnalysis]
  );

  // 8초 주기 자동 화면 감지 (사용자가 직접 자동 감지를 켠 경우에만 동작)
  useEffect(() => {
    if (!isSharing || isPaused || !autoAnalyze) return;
    const interval = setInterval(() => captureVideoAndAnalyze(false), 8000);
    return () => {
      clearInterval(interval);
    };
  }, [isSharing, isPaused, autoAnalyze, captureVideoAndAnalyze]);

  // 실제 스크린샷 파일 처리 (업로드 및 Ctrl+V 붙여넣기 공용)
  const processImageFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith('image/')) return;
      if (isSharing) stopScreenShare();

      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result;
        if (typeof dataUrl === 'string') {
          setUploadedPreviewImage(dataUrl);
          runVisionAnalysis(dataUrl, true);
        }
      };
      reader.readAsDataURL(file);
    },
    [isSharing, runVisionAnalysis]
  );

  // 전역 Ctrl+V 클립보드 스크린샷 붙여넣기 지원
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            processImageFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [processImageFile]);

  const currentSteps = WORKFLOW_STEPS[track];
  const activeStepData = currentSteps.find((s) => s.step === selectedStep) || currentSteps[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* ==================================================================== */}
      {/* 상단 네비게이션 바                                                    */}
      {/* ==================================================================== */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-inner">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight">특허로 AI 출원 코치</h1>
                <span className="hidden sm:inline-block text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-0.5 rounded-full">
                  학생 전자출원 실시간 감독관
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden md:block">
                patent.go.kr 화면공유로 수수료 0원 설정·출원인 오류·서식 실수를 실시간으로 막아줍니다
              </p>
            </div>
          </div>

          {/* 우측 컨트롤: 트랙 선택 & 특허로 열기 & 설정 */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="bg-slate-800 p-1 rounded-xl border border-slate-700 flex text-xs font-semibold">
              <button
                onClick={() => {
                  setTrack('patent');
                  setSelectedStep(1);
                  setAnalysisResult(null);
                  lastSignatureRef.current = '';
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  track === 'patent' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                특허출원
              </button>
              <button
                onClick={() => {
                  setTrack('design');
                  setSelectedStep(1);
                  setAnalysisResult(null);
                  lastSignatureRef.current = '';
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  track === 'design' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                디자인출원
              </button>
            </div>

            <a
              href="https://www.patent.go.kr/smart/portal/Main.do"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl text-xs font-semibold transition"
            >
              <span>특허로 열기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              title={voiceEnabled ? '음성 경고 켜짐' : '음성 경고 꺼짐'}
              className={`p-2 rounded-xl border transition ${
                voiceEnabled
                  ? 'bg-slate-800 border-slate-700 text-indigo-400 hover:bg-slate-700'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={handleDownloadZip}
              title="Vercel 배포용 전체 프로젝트 ZIP 다운로드"
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-xs font-bold shadow transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>배포용 ZIP</span>
            </button>

            <button
              onClick={() => setShowSettings(true)}
              title="API 및 환경 설정"
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* 8단계 진행률 스텝퍼 바                                                */}
      {/* ==================================================================== */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[680px] gap-1">
            {currentSteps.map((s) => {
              const isCurrent = selectedStep === s.step;
              const isCompleted = selectedStep > s.step;
              const isCriticalStep = s.step === 3 || s.step === 7;
              return (
                <button
                  key={s.step}
                  onClick={() => setSelectedStep(s.step)}
                  className={`flex-1 flex items-center gap-2 px-2.5 py-2 rounded-xl text-left border transition ${
                    isCurrent
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-sm'
                      : isCompleted
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isCurrent
                        ? 'bg-indigo-600 text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.step}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate flex items-center gap-1">
                      <span>{s.shortTitle}</span>
                      {isCriticalStep && (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" title="핵심 주의 단계" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 메인 2단 워크스페이스                                                 */}
      {/* ==================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ------------------------------------------------------------------ */}
        {/* 좌측 패널 (7컬럼): 실시간 화면공유 뷰어 + 스크린샷 업로드 + 사전 대조 */}
        {/* ------------------------------------------------------------------ */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* 숨겨진 파일 입력 */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processImageFile(file);
              e.target.value = '';
            }}
            className="hidden"
          />

          {/* 화면공유 컨트롤 카드 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isSharing && !isPaused
                      ? 'bg-emerald-400 animate-ping'
                      : isPaused
                      ? 'bg-amber-400'
                      : uploadedPreviewImage
                      ? 'bg-indigo-400'
                      : 'bg-slate-500'
                  }`}
                />
                <span className="font-bold text-sm">
                  {isSharing
                    ? isPaused
                      ? '보안 일시정지 중 (인증서 입력 보호)'
                      : '실시간 화면 감시 작동 중'
                    : uploadedPreviewImage
                    ? '캡처 이미지 판독 완료'
                    : '특허로 화면 연결 대기 중'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isSharing ? (
                  <>
                    <button
                      onClick={startScreenShare}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow transition"
                    >
                      <Monitor className="w-4 h-4" />
                      <span>특허로 창 공유 시작</span>
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>스크린샷 업로드</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => captureVideoAndAnalyze(true)}
                      disabled={isPaused || isAnalyzing}
                      className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                      <span>지금 즉시 판독</span>
                    </button>

                    <button
                      onClick={() => setIsPaused(!isPaused)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                        isPaused
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      }`}
                    >
                      {isPaused ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>분석 재개</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>인증서 입력 일시정지</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={stopScreenShare}
                      className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      <MonitorOff className="w-3.5 h-3.5" />
                      <span>종료</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* 비디오 / 업로드 스크린샷 미리보기 영역 */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) processImageFile(file);
              }}
              className={`relative bg-slate-950 aspect-video flex items-center justify-center overflow-hidden transition ${
                isDragging ? 'ring-4 ring-indigo-500 bg-slate-900' : ''
              }`}
            >
              <video
                ref={videoRef}
                className={`w-full h-full object-contain ${isSharing ? 'block' : 'hidden'}`}
                muted
                playsInline
              />
              <canvas ref={canvasRef} className="hidden" />

              {!isSharing && uploadedPreviewImage && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={uploadedPreviewImage}
                    alt="업로드된 특허로 화면"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-3 right-3 flex gap-2">
                    <button
                      onClick={() => runVisionAnalysis(uploadedPreviewImage, true)}
                      disabled={isAnalyzing}
                      className="bg-indigo-600/90 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                      <span>다시 판독</span>
                    </button>
                    <button
                      onClick={() => {
                        setUploadedPreviewImage(null);
                        setAnalysisResult(null);
                      }}
                      className="bg-slate-900/90 hover:bg-slate-800 text-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-bold shadow"
                    >
                      닫기
                    </button>
                  </div>
                </div>
              )}

              {!isSharing && !uploadedPreviewImage && (
                <div className="text-center p-6 max-w-md space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-indigo-400">
                    <Monitor className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-white font-bold text-base">
                      {isIframeBlocked
                        ? '미리보기 창에서는 스크린샷 붙여넣기 / 업로드로 작동합니다'
                        : '특허로(patent.go.kr) 창을 공유하거나 캡처해 붙여넣으세요'}
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      {isIframeBlocked ? (
                        <>
                          샌드박스 미리보기 창은 브라우저 보안상 화면공유 API가 제한됩니다. 특허로 화면을
                          캡처(<strong className="text-slate-200">Win+Shift+S</strong>)한 뒤 이곳에{' '}
                          <strong className="text-emerald-400">Ctrl+V</strong>로 붙여넣거나 이미지를 끌어다
                          놓으세요.
                        </>
                      ) : (
                        <>
                          <strong className="text-indigo-400">[특허로 창 공유 시작]</strong>을 누르면 2.5초마다
                          화면을 자동 감시하며, 특허로 화면을 캡처(Win+Shift+S)한 뒤 이곳에{' '}
                          <strong className="text-emerald-400">Ctrl+V</strong>로 붙여넣어도 즉시 AI가
                          판독합니다.
                        </>
                      )}
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                    {!isIframeBlocked && (
                      <button
                        onClick={startScreenShare}
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition"
                      >
                        <Monitor className="w-4 h-4" />
                        <span>실시간 창 공유 시작</span>
                      </button>
                    )}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow"
                    >
                      <Upload className="w-4 h-4" />
                      <span>특허로 스크린샷 업로드 (또는 드래그)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 인증서 비밀번호 입력 보안 오버레이 */}
              {isSharing && isPaused && (
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-3">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h4 className="text-white font-bold text-base mb-1">
                    개인정보 및 인증서 비밀번호 보호 모드
                  </h4>
                  <p className="text-slate-300 text-xs max-w-sm leading-relaxed mb-4">
                    화면 전송이 일시 중지되었습니다. 부모님 공동인증서 비밀번호 입력을 마친 후 아래 버튼을 눌러
                    분석을 재개하세요.
                  </p>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>분석 재개하기</span>
                  </button>
                </div>
              )}
            </div>

            {/* 하단 상태바 (수동 검사 메인 버튼 및 선택적 자동 감지) */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                {isSharing && !isPaused && (
                  <button
                    onClick={() => captureVideoAndAnalyze(true)}
                    disabled={isAnalyzing}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-3.5 py-2 rounded-xl font-bold shadow-sm transition"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    <span>{isAnalyzing ? 'AI가 화면 판독 중...' : '현재 화면 AI 검사하기 (1회 호출)'}</span>
                  </button>
                )}

                <label className="flex items-center gap-2 cursor-pointer text-slate-600 font-medium">
                  <input
                    type="checkbox"
                    checked={autoAnalyze}
                    onChange={(e) => setAutoAnalyze(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>8초마다 자동 감시 (토큰 절약 모드)</span>
                </label>
                {lastAnalyzedTime && (
                  <span className="text-slate-400">마지막 판독: {lastAnalyzedTime}</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-slate-500">
                <ClipboardPaste className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  캡처 후 <strong className="text-slate-700">Ctrl+V</strong> 붙여넣기도 즉시 판독됩니다
                </span>
              </div>
            </div>
          </div>

          {/* 사전 준비 정보 대조 카드 (접이식) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <button
              onClick={() => setShowRefPanel(!showRefPanel)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-indigo-600" />
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    사전 준비 정보 입력 (명세서 명칭·파일명 자동 검증용)
                  </div>
                  <div className="text-xs text-slate-500">
                    미리 적어두면 첨부파일명 15자 초과 여부와 화면 오타를 AI가 자동으로 대조합니다
                  </div>
                </div>
              </div>
              {showRefPanel ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {showRefPanel && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">발명의 국문 명칭</label>
                  <input
                    type="text"
                    value={refInfo.titleKr}
                    onChange={(e) => setRefInfo({ ...refInfo, titleKr: e.target.value })}
                    placeholder="예: 계량부가 구비된 면 보관용기"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">발명의 영문 명칭</label>
                  <input
                    type="text"
                    value={refInfo.titleEn}
                    onChange={(e) => setRefInfo({ ...refInfo, titleEn: e.target.value })}
                    placeholder="예: Noodle container having measuring hole"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">청구항 개수</label>
                  <input
                    type="number"
                    min="1"
                    value={refInfo.claimCount}
                    onChange={(e) => setRefInfo({ ...refInfo, claimCount: e.target.value })}
                    placeholder="예: 1"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    명세서 첨부파일명 (15자 미만 & 특수문자 불가)
                  </label>
                  <input
                    type="text"
                    value={refInfo.fileName}
                    onChange={(e) => setRefInfo({ ...refInfo, fileName: e.target.value })}
                    placeholder="예: 홍길동_명세서.hlz"
                    className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${
                      !fileValidation.valid
                        ? 'border-red-500 bg-red-50 text-red-900'
                        : 'border-slate-300 focus:border-indigo-500'
                    }`}
                  />
                  {refInfo.fileName && (
                    <p
                      className={`mt-1 font-medium ${
                        fileValidation.valid ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {fileValidation.msg}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* 우측 패널 (5컬럼): AI 실시간 판독 결과 & 단계별 가이드 & 핵심 3원칙   */}
        {/* ------------------------------------------------------------------ */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* API 오류 메시지 */}
          {apiError && (
            <div className="bg-amber-50 border border-amber-300 text-amber-900 p-4 rounded-2xl text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>판독 연결 안내</span>
              </div>
              <p className="leading-relaxed">{apiError}</p>
            </div>
          )}

          {/* 1. 치명적 실수(함정) 감지 시 최상단 빨간 경고 배너 */}
          {analysisResult?.is_trap_detected && (
            <div className="bg-red-600 text-white p-5 rounded-2xl shadow-lg border-2 border-red-400">
              <div className="flex items-start gap-3">
                <div className="bg-white/20 p-2 rounded-xl shrink-0 mt-0.5">
                  <ShieldAlert className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-1.5">
                  <div className="font-extrabold text-base tracking-tight">
                    잠깐 멈추세요! 치명적 출원 오류 감지
                  </div>
                  <p className="text-sm leading-relaxed text-red-50 font-medium">
                    {analysisResult.warning_message}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 2. 안전 상태 확인 배너 (함정 없음 & 분석 완료 시) */}
          {analysisResult && !analysisResult.is_trap_detected && (
            <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-sm flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 shrink-0" />
              <div className="text-xs sm:text-sm font-semibold">
                현재 화면에서 출원 오류나 유료 전환 함정이 발견되지 않았습니다.
              </div>
            </div>
          )}

          {/* 3. AI 실시간 분석 및 현재 단계 가이드 카드 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                <Layers className="w-3.5 h-3.5" />
                <span>
                  STEP {activeStepData.step} / {currentSteps.length}
                </span>
              </span>

              {isAnalyzing ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>AI 화면 판독 중...</span>
                </span>
              ) : (
                <span className="text-xs text-slate-400">
                  {analysisResult ? 'AI 자동 매칭됨' : '수동 단계 가이드'}
                </span>
              )}
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {analysisResult ? analysisResult.step_title : activeStepData.title}
              </h2>
            </div>

            {/* 지금 바로 할 일 */}
            <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span>지금 바로 할 일</span>
              </div>
              <p className="text-sm text-slate-800 font-medium leading-relaxed">
                {analysisResult ? analysisResult.next_action : activeStepData.summary}
              </p>
            </div>

            {/* AI가 화면에서 읽은 내용 */}
            {analysisResult && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>AI가 화면에서 확인한 상태</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {analysisResult.screen_observation}
                </p>
              </div>
            )}

            {/* 현재 단계 체크리스트 */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-bold text-slate-700">이 단계 필수 체크리스트</div>
              <ul className="space-y-1.5">
                {activeStepData.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="w-4 h-4 rounded bg-slate-100 border border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-600 shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 단계별 주의사항 박스 */}
            <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 leading-relaxed">
                <span className="font-bold">주의: </span>
                {activeStepData.trap}
              </div>
            </div>

            {/* 수동 이전/다음 단계 이동 버튼 */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setAnalysisResult(null);
                  setSelectedStep((prev) => Math.max(1, prev - 1));
                }}
                disabled={selectedStep === 1}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                ← 이전 단계 보기
              </button>
              <button
                onClick={() => {
                  setAnalysisResult(null);
                  setSelectedStep((prev) => Math.min(currentSteps.length, prev + 1));
                }}
                disabled={selectedStep === currentSteps.length}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-40"
              >
                다음 단계 보기 →
              </button>
            </div>
          </div>

          {/* 4. 학생 출원 절대 3원칙 요약 카드 */}
          <div className="bg-slate-900 text-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Info className="w-4 h-4 text-indigo-400" />
              <span>미성년자 학생 출원 절대 3원칙</span>
            </div>
            <div className="space-y-2 text-xs leading-relaxed text-slate-300">
              <p>
                <strong className="text-white">① 로그인/서명:</strong> 반드시{' '}
                <span className="text-amber-300 font-semibold">부모님 공동인증서</span>로 로그인하고
                제출합니다.
              </p>
              <p>
                <strong className="text-white">② 출원인·발명자:</strong> 부모님 이름을 삭제하고{' '}
                <span className="text-emerald-300 font-semibold">학생 본인 특허고객번호</span>만
                넣습니다. (부모님은 법정대리인에만 입력)
              </p>
              <p>
                <strong className="text-white">③ 수수료 0원:</strong> 감면 탭 체크를 모두 끄고,
                면제 탭에서 <span className="text-emerald-300 font-semibold">만 6세~19세 미만</span>만
                체크해 <strong>0원</strong>을 확인합니다.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* ==================================================================== */}
      {/* 하단 섹션: 특허로 자주 묻는 오류(FAQ) 트러블슈팅                       */}
      {/* ==================================================================== */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-base text-slate-900">
              출원 중 에러가 떴나요? 자주 발생하는 특허로 오류 즉시 해결
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FAQ_ITEMS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50"
                >
                  <button
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-100/70 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[11px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded shrink-0">
                        {faq.badge}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                        {faq.question}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-700 leading-relaxed whitespace-pre-line border-t border-slate-200/60 bg-white">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* API 키 설정 모달 (독립 웹 배포용)                                      */}
      {/* ==================================================================== */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">배포 환경 API 설정</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              현재 미리보기 환경에서는 별도 키 입력 없이 바로 작동합니다. 나중에 Vercel이나 Netlify 등에
              독립 홈페이지로 배포하실 때만 본인의 Gemini API Key를 입력해 사용하세요.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Gemini API Key (선택 사항)
              </label>
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => handleSaveApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowSettings(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold"
              >
                저장 후 닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
