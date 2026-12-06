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
  X,
  Check,
  Info,
  Layers,
  Upload,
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
            tailwindcss: '^3.4.16',
            vite: '^6.0.3'
          }
        },
        null,
        2
      )
    },
    {
      name: 'index.html',
      content: `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>특허로 AI 실시간 출원 코치</title>
  </head>
  <body class="bg-slate-50 text-slate-900">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`
    },
    {
      name: 'tailwind.config.js',
      content: `export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
};`
    },
    {
      name: 'postcss.config.js',
      content: `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};`
    },
    {
      name: 'src/index.css',
      content: `@tailwind base;
@tailwind components;
@tailwind utilities;`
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
);`
    },
    {
      name: 'src/App.jsx',
      content: currentAppSource
    },
    {
      name: 'README.md',
      content: `# 특허로 AI 실시간 출원 코치

## Vercel 배포 방법
1. 이 폴더를 GitHub 새 저장소에 업로드합니다.
2. Vercel에서 저장소를 Import 하고 Environment Variables에 \`VITE_GEMINI_API_KEY\`를 추가한 뒤 Deploy를 누릅니다.
`
    }
  ];

  const parts = [];
  const centralDir = [];
  let offset = 0;

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = encoder.encode(file.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(localHeader.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, 0, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, dataBytes.length, true);
    view.setUint32(22, dataBytes.length, true);
    view.setUint16(26, nameBytes.length, true);
    view.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    parts.push(localHeader, dataBytes);

    const cdHeader = new Uint8Array(46 + nameBytes.length);
    const cdView = new DataView(cdHeader.buffer);
    cdView.setUint32(0, 0x02014b50, true);
    cdView.setUint16(4, 20, true);
    cdView.setUint16(6, 20, true);
    cdView.setUint16(8, 0x0800, true);
    cdView.setUint16(10, 0, true);
    cdView.setUint16(12, 0, true);
    cdView.setUint16(14, 0, true);
    cdView.setUint32(16, crc, true);
    cdView.setUint32(20, dataBytes.length, true);
    cdView.setUint32(24, dataBytes.length, true);
    cdView.setUint16(28, nameBytes.length, true);
    cdView.setUint16(30, 0, true);
    cdView.setUint16(32, 0, true);
    cdView.setUint16(34, 0, true);
    cdView.setUint16(36, 0, true);
    cdView.setUint32(38, 0, true);
    cdView.setUint32(42, offset, true);
    cdHeader.set(nameBytes, 46);

    centralDir.push(cdHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const cdOffset = offset;
  let cdSize = 0;
  centralDir.forEach((cd) => {
    parts.push(cd);
    cdSize += cd.length;
  });

  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  eocdView.setUint32(0, 0x06054b50, true);
  eocdView.setUint16(4, 0, true);
  eocdView.setUint16(6, 0, true);
  eocdView.setUint16(8, files.length, true);
  eocdView.setUint16(10, files.length, true);
  eocdView.setUint32(12, cdSize, true);
  eocdView.setUint32(16, cdOffset, true);
  eocdView.setUint16(20, 0, true);
  parts.push(eocd);

  const blob = new Blob(parts, { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'patent-ro-coach-deploy.zip';
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================================
// 1. 특허로(patent.go.kr) 8단계 출원 워크플로우 상태 머신 데이터
// ============================================================================
const PATENT_STEPS = [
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
    title: '특허출원서 서식 선택 (새 팝업 창 열림)',
    shortTitle: '서식선택',
    summary: '메인 화면 우측 하단 [웹작성/제출] → [특허] 아이콘을 클릭하면 새 출원서 작성 창이 열립니다.',
    trap: '새 팝업 창이 열렸는데 AI 화면이 메인 화면에 멈춰 있다면 상단 [공유 창 전환] 버튼을 눌러 새 창을 선택하세요.',
    checklist: ['우측 하단 [웹작성/제출] → [특허] 클릭', '새로 열린 창에서 [특허출원서] 선택', '새 창이 안 보이면 [공유 창 전환] 클릭']
  },
  {
    step: 3,
    title: '출원인 입력 (부모님 삭제 후 본인만)',
    shortTitle: '출원인',
    summary: '기본으로 들어간 부모님 이름을 체크해 [선택삭제]한 뒤, 학생 본인 특허고객번호만 추가하세요.',
    trap: '출원인 목록에 부모님 이름이 남아있으면 유료로 전환되어 수수료가 청구됩니다!',
    checklist: ['부모님 이름 체크 후 [선택삭제]', '학생 본인 특허고객번호 검색 → [추가] → [적용]', '지분·대표자 항목은 건드리지 않기']
  },
  {
    step: 4,
    title: '법정대리인 입력 (부모님 등록)',
    shortTitle: '법정대리인',
    summary: '미성년자 출원이므로 [법정대리인] 체크박스를 누르고 부모님 특허고객번호를 추가하세요.',
    trap: '부모님 성함은 출원인이 아니라 반드시 법정대리인 칸에 들어가야 합니다.',
    checklist: ['[법정대리인] 체크박스 선택', '[추가] 클릭 후 부모님 고객번호 검색', '[추가] → [적용] 클릭']
  },
  {
    step: 5,
    title: '명세서 첨부 및 발명의 명칭 입력',
    shortTitle: '명세서첨부',
    summary: '명세서 파일을 첨부하고 명세서 본문과 100% 동일한 국문/영문 명칭을 입력하세요.',
    trap: '첨부 파일명이 15자 이상이거나 공백·특수문자가 포함되면 첨부 오류가 발생합니다.',
    checklist: ['파일명 15자 미만·특수문자 없음 확인', '국문 명칭 일치 확인', '영문 명칭 일치 확인 (괄호 제외)']
  },
  {
    step: 6,
    title: '발명자 입력 (학생 본인만)',
    shortTitle: '발명자',
    summary: '[출원인과 동일]을 누르지 말고 학생 본인 특허고객번호를 검색해 체크 후 적용하세요.',
    trap: '발명자 항목에 부모님 이름이 포함되면 수수료 면제 대상에서 제외됩니다.',
    checklist: ['학생 본인 고객번호 및 성명 검색', '[추가] 후 목록 체크박스 선택', '[적용] 버튼 클릭']
  },
  {
    step: 7,
    title: '수수료 면제 설정 (0원 필수 확인)',
    shortTitle: '수수료 0원',
    summary: '청구항 수 입력 후 [면제감면대상] → 감면 체크 모두 해제 → 면제(6~19세 미만) 체크 후 0원을 확인하세요.',
    trap: '면제후 수수료가 0원이 아니면 절대 제출하지 마세요! 감면 탭의 개인 70% 감면을 꼭 해제해야 합니다.',
    checklist: ['[면제감면대상] 클릭', '수수료 감면 탭 체크 전부 해제', '수수료 면제 탭 [6세 이상 19세 미만인 자] 체크 → 0원 확인']
  },
  {
    step: 8,
    title: '온라인 제출 및 출원번호통지서 저장',
    shortTitle: '제출/통지서',
    summary: '부모님 공동인증서로 전자서명 후 제출하고, [My특허로] → [제출결과조회]에서 출원번호통지서를 저장하세요.',
    trap: '접수완료 후 반드시 서류명을 클릭해 출원번호통지서 PDF를 저장해야 출원 증빙이 완료됩니다.',
    checklist: ['[작성완료 및 서명] → [온라인제출]', '부모님 공동인증서 비밀번호 입력', '[제출결과조회]에서 출원번호통지서 저장']
  }
];

const DESIGN_STEPS = [
  {
    step: 1,
    title: '부모님 공동인증서 로그인',
    shortTitle: '로그인',
    summary: '반드시 부모님 특허고객번호 및 부모님 공동인증서로 로그인하세요.',
    trap: '로그인 후 우측 상단에 부모님 성함이 표시되는지 꼭 확인하세요.',
    checklist: ['특허로(patent.go.kr) 접속', '부모님 공동인증서로 로그인', '상단 부모님 성함 확인']
  },
  {
    step: 2,
    title: '디자인 출원서 선택 (새 팝업 창 열림)',
    shortTitle: '서식/물품류',
    summary: '메인 화면 우측 하단 [웹작성/제출] → [디자인] 아이콘을 클릭해 새 창을 연 뒤, 물품류에 맞춰 일부심사/심사 출원서를 선택하세요.',
    trap: '1, 2, 3, 5, 9, 11, 19류는 [디자인일부심사등록출원서], 그 외는 일반 [디자인심사등록출원서]를 선택해야 합니다.',
    checklist: ['우측 하단 [웹작성/제출] → [디자인] 클릭', '새 창이 안 보이면 [공유 창 전환] 클릭', '물품류 번호 확인 후 출원서 선택']
  },
  {
    step: 3,
    title: '출원인 입력 (부모님 삭제 후 본인만)',
    shortTitle: '출원인',
    summary: '부모님 이름을 선택 삭제하고 학생 본인 특허고객번호만 추가하세요.',
    trap: '출원인에 부모님 이름이 남아있으면 수수료 0원 면제가 적용되지 않습니다.',
    checklist: ['부모님 이름 체크 후 [선택삭제]', '학생 본인 고객번호 추가 및 적용']
  },
  {
    step: 4,
    title: '법정대리인 입력 (부모님 등록)',
    shortTitle: '법정대리인',
    summary: '[법정대리인] 체크 후 부모님 특허고객번호를 등록하세요.',
    trap: '법정대리인 항목을 누락하면 미성년자 출원 보정 요구가 나올 수 있습니다.',
    checklist: ['[법정대리인] 체크박스 선택', '부모님 특허고객번호 검색 → 추가 → 적용']
  },
  {
    step: 5,
    title: '1디자인 여부 및 물품류/물품명칭 선택',
    shortTitle: '물품지정',
    summary: '1디자인 선택 후 [찾기] 버튼을 눌러 물품류와 디자인의 대상이 되는 물품을 지정하세요.',
    trap: '고시된 물품명칭 중 각괄호 [ ] 안의 용도 설명은 물품 명칭에 기재할 수 없습니다.',
    checklist: ['1디자인 선택', '물품류 찾기 선택', '대상 물품 찾기 선택']
  },
  {
    step: 6,
    title: '창작자 입력 (학생 본인만)',
    shortTitle: '창작자',
    summary: '창작자 항목에 학생 본인 특허고객번호만 입력하고 체크 후 적용하세요.',
    trap: '창작자에 부모님 성함이 들어가면 면제 대상에서 제외됩니다.',
    checklist: ['학생 본인 고객번호 검색 → 추가', '목록 체크 후 [적용] 클릭']
  },
  {
    step: 7,
    title: '수수료 면제 설정 (0원 필수 확인)',
    shortTitle: '수수료 0원',
    summary: '[면제감면대상]에서 개인 70% 감면 체크를 해제하고, 수수료 면제 탭에서 [6세 이상 19세 미만인 자]를 체크해 0원을 만드세요.',
    trap: '감면후 수수료 13,500원이 떠 있다면 감면 체크가 안 풀린 것입니다! 반드시 0원을 확인하세요.',
    checklist: ['[면제감면대상] 클릭', '수수료 감면 탭 [개인 70% 감면] 해제', '수수료 면제 탭 [6세 이상 19세 미만] 체크 → 0원 확인']
  },
  {
    step: 8,
    title: '도면/명세서 첨부 및 온라인 제출',
    shortTitle: '제출/통지서',
    summary: '도면이 포함된 디자인 명세서(.hlz 등)를 첨부하고 부모님 인증서로 제출 후 출원번호통지서를 저장하세요.',
    trap: '파일명 15자 미만·특수문자 금지 규칙을 지키고, 제출 후 출원번호통지서를 꼭 저장하세요.',
    checklist: ['명세서 파일찾기 첨부', '온라인제출 및 인증서 서명', '출원번호통지서 저장']
  }
];

const FAQ_TROUBLESHOOTING = [
  {
    code: '수수료 0원이 안 떠요 (13,500원 / 46,000원 / 273,000원 표시)',
    solution:
      '1) [면제감면대상] 클릭 → 상단 [수수료 감면] 탭에서 "발명자와 출원인이 동일한 개인출원(70%)" 체크 해제\n2) [수수료 면제] 탭으로 이동 → "6세 이상 19세 미만인 자"만 체크 후 [적용]\n3) 출원인·발명자(창작자) 목록에 부모님 이름이 완전히 삭제되었는지 확인하세요.'
  },
  {
    code: '파일 실행 불가능 (코드 740 오류)',
    solution:
      '통합명세서작성기 아이콘 위에서 마우스 오른쪽 버튼 클릭 → [속성] → [호환성] 탭에서 "관리자 권한으로 이 프로그램 실행"을 체크하거나, 우클릭 후 [관리자 권한으로 실행]으로 여세요.'
  },
  {
    code: '파일명과 XML이 일치하지 않습니다 (RENAME 오류)',
    solution:
      '명세서 작성기에서 빨간색 파일(HLZ)로 변환한 뒤 윈도우 탐색기에서 파일 이름을 임의로 변경하면 발생합니다. 통합명세서작성기에서 다시 변환 저장한 뒤 이름 변경 없이 그대로 첨부하세요.'
  },
  {
    code: '명세서 파일 첨부가 안 돼요',
    solution:
      '첨부 파일명이 15자 이상이거나 공백(띄어쓰기), 특수문자(&, @, #, /, %, ? 등)가 들어가면 첨부가 거부됩니다. 파일명을 "홍길동_명세서"처럼 15자 이내로 짧게 저장하세요.'
  },
  {
    code: '사이트 버튼 클릭이 안 되거나 인증서 창이 안 떠요',
    solution:
      '특허로 접속 시 상단에 뜨는 보안프로그램(MagicLine 등)을 모두 설치한 뒤 브라우저를 완전히 껐다 켜세요. 크롬과 엣지(Edge)를 번갈아 시도해 보고, 계속 안 되면 특허로 고객센터(1544-8080) 원격상담을 이용하세요.'
  }
];

const PATENT_RO_SYSTEM_PROMPT = `
너는 초·중·고등학생의 특허로(patent.go.kr) 전자출원을 실시간 화면공유로 보조하는 AI 출원 감독관이다.
학생이 보고 있는 특허로 화면 캡처 이미지를 분석해서 현재 몇 단계인지 판별하고, 치명적 실수가 있는지 검사하며, 화면 위에서 학생이 지금 클릭하거나 수정해야 할 UI 위치 좌표(target_box)를 정확히 짚어줘야 한다.

[특허출원 8단계 규칙]
1. 로그인: 반드시 부모님 명의 특허고객번호 및 부모님 공동인증서로 로그인해야 함. 우측 상단 이름이 학생 본인이면 잘못된 로그인이며 반드시 부모님 성함이 떠야 함.
2. 서식선택 및 새 창 전환:
   - 특허출원: 메인 화면 우측 하단 [웹작성/제출] -> [특허] 아이콘(또는 상단 [신청/제출] -> [국내출원신청] -> [특허]) 클릭 시 새 팝업 창이 열림. 화면에 메인 페이지의 [웹작성/제출] 영역이 보이면 [특허] 아이콘에 target_box를 찍어주고, "클릭 후 새 작성기 창이 열리면 상단 [공유 창 전환] 버튼으로 새 창을 선택해 주세요"라고 안내할 것.
   - 디자인출원: 메인 화면 우측 하단 [웹작성/제출] -> [디자인] 클릭 후 물품류가 1류(식품), 2류(의류/잡화), 3류(여행용품/케이스), 5류(섬유), 9류(포장/용기), 11류(장식용품), 19류(문방구/사무용품/교재)면 '디자인일부심사등록출원서', 그 외는 '디자인심사등록출원서'.
3. 출원인 입력 (치명적 함정 1): 기본으로 들어가 있는 부모님 이름을 체크해 [선택삭제]하고, 학생 본인 특허고객번호만 추가해야 함. 출원인 목록에 부모님 이름이 남아있으면 유료로 전환됨.
4. 법정대리인 입력: [법정대리인] 체크 -> [추가] -> 부모님 특허고객번호 입력.
5. 명세서 첨부 및 명칭 (치명적 함정 2): 첨부 파일명이 15자 이상이거나 공백/특수문자 포함 시 오류 발생. 국문/영문 명칭은 명세서와 100% 일치해야 함.
6. 발명자/창작자 입력 (치명적 함정 3): '출원인과 동일'을 누르지 말고 학생 본인 특허고객번호만 검색해 추가 후 적용해야 함. 부모님 이름 포함 시 면제 불가.
7. 수수료 설정 (치명적 함정 4 - 가장 중요): [면제감면대상] 클릭 -> '수수료 감면' 탭의 모든 체크 해제(특히 개인 70% 감면 해제) -> '수수료 면제' 탭에서 '6세 이상 19세 미만인 자'만 체크 후 적용 -> '면제후 수수료 0원' 필수 확인. 화면에 13,500원, 46,000원, 56,000원, 273,000원 등 0원이 아닌 금액이 보이면 무조건 is_trap_detected=true로 경고할 것.
8. 온라인 제출 및 출원번호통지서 저장: 부모님 공동인증서로 전자서명 후 온라인제출 완료, 이후 [My특허로] -> [제출결과조회] -> 서류명 클릭해 '출원번호통지서' 저장.

[좌표(target_box) 지정 규칙]
- 이미지 전체를 가로 0~1000, 세로 0~1000 정규화 좌표계로 보고, 학생이 지금 즉시 클릭하거나 수정해야 할 버튼/입력란/체크박스/경고 대상 영역의 좌표를 [ymin, xmin, ymax, xmax] 정수 배열로 반환하라.
- 예: 수수료가 0원이 아니면 [면제감면대상] 버튼 위치에 좌표를 찍어주고 target_label에 "여기를 눌러 0원으로 변경!"이라고 적어라.
- 예: 출원인 목록에 부모님 이름이 남아있으면 [선택삭제] 버튼 또는 부모님 이름 행에 좌표를 찍어라.
- 특허로 화면이 아니거나 특정 지목 대상이 없으면 target_box는 빈 배열 []로 반환하라.

[출력 JSON 스키마 엄수]
{
  "step_number": 정수 (1~8, 특허로 화면이 아니면 0),
  "step_title": "현재 단계 제목",
  "screen_observation": "AI가 화면에서 실제로 읽은 UI 텍스트, 이름, 금액, 버튼 상태 요약",
  "is_trap_detected": true 또는 false,
  "warning_message": "치명적 실수/오류 감지 시 즉시 알릴 경고 문구 (정상일 때는 빈 문자열)",
  "next_action": "학생이 지금 바로 클릭하거나 입력해야 할 구체적 행동 안내",
  "is_sensitive_popup": true 또는 false (공동인증서 비밀번호 입력창 MagicLine 등이 떴을 때 true),
  "target_box": [ymin, xmin, ymax, xmax] 또는 [],
  "target_label": "빨간 동그라미 옆에 띄울 짧은 행동 지시 (예: '여기 클릭: 면제감면대상', '부모님 삭제!')"
}
`;

// ============================================================================
// 2. Gemini API 직접 호출 함수 (모델 자동 폴백 지원)
// ============================================================================
async function analyzeScreenWithGemini({ apiKey, base64Image, track, prepInfo }) {
  const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, '');
  const trackText = track === 'design' ? '디자인출원' : '특허출원';

  let prepContext = '';
  if (prepInfo.studentName || prepInfo.parentName || prepInfo.titleKr || prepInfo.titleEn || prepInfo.fileName) {
    prepContext = `\n[학생 사전 입력 기준 정보 - 화면과 반드시 대조할 것]\n`;
    if (prepInfo.studentName)
      prepContext += `- 학생(출원인·발명자·창작자) 성명: "${prepInfo.studentName}" (로그인 상단에 이 이름이 뜨면 잘못된 로그인! 반대로 출원인·발명자 목록에는 반드시 이 이름만 있어야 함)\n`;
    if (prepInfo.parentName)
      prepContext += `- 부모님(로그인·법정대리인) 성명: "${prepInfo.parentName}" (로그인 상단과 법정대리인 칸에는 이 이름이 있어야 함! 반대로 출원인·발명자 목록에 이 이름이 남아있으면 즉시 경고할 것)\n`;
    if (prepInfo.titleKr) prepContext += `- 확정 국문 명칭: "${prepInfo.titleKr}"\n`;
    if (prepInfo.titleEn) prepContext += `- 확정 영문 명칭: "${prepInfo.titleEn}"\n`;
    if (prepInfo.fileName)
      prepContext += `- 첨부 예정 파일명: "${prepInfo.fileName}" (길이: ${prepInfo.fileName.length}자)\n`;
  }

  const userPrompt = `현재 출원 트랙: [${trackText}]${prepContext}\n첨부된 화면 이미지를 분석해 지정된 JSON 형식으로만 응답하라.`;

  const candidateModels = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
  let lastError = null;

  for (const modelName of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: PATENT_RO_SYSTEM_PROMPT }]
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: cleanBase64
                }
              },
              { text: userPrompt }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      if (response.status === 404 && modelName !== candidateModels[candidateModels.length - 1]) {
        lastError = new Error(`API 오류 (${response.status}): ${errText}`);
        continue;
      }
      throw new Error(`API 오류 (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('AI 응답 텍스트가 비어 있습니다.');
    }

    const jsonCleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    return JSON.parse(jsonCleaned);
  }

  throw lastError || new Error('사용 가능한 Gemini 모델을 찾지 못했습니다.');
}

// ============================================================================
// 3. 메인 애플리케이션 컴포넌트
// ============================================================================
export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const diffCanvasRef = useRef(null);
  const stageContainerRef = useRef(null);
  const lastPixelHashRef = useRef('');
  const lastSpokenRef = useRef('');

  // 환경변수에서 기본 API 키 로드 (es2015 경고 회피 및 Vite 빌드 지원)
  const envApiKey = (() => {
    try {
      const metaEnv = new Function('return typeof import.meta !== "undefined" ? import.meta.env : undefined')();
      return (metaEnv && metaEnv.VITE_GEMINI_API_KEY) || '';
    } catch {
      return '';
    }
  })();

  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem('PATENT_COACH_GEMINI_KEY') || envApiKey;
    } catch {
      return envApiKey;
    }
  });
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKeyInput, setTempKeyInput] = useState(apiKey);

  // 출원 트랙 및 화면공유 상태
  const [track, setTrack] = useState('patent');
  const [isSharing, setIsSharing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoAnalyze, setAutoAnalyze] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [shareError, setShareError] = useState('');
  const [lastCaptureTime, setLastCaptureTime] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState(null);

  // AI 판독 결과 및 수동 선택 단계
  const [aiResult, setAiResult] = useState(null);
  const [selectedStep, setSelectedStep] = useState(1);

  // 화면공유/이미지 렌더링 영역(object-contain 보정용)
  const [mediaBox, setMediaBox] = useState(null);

  // 사전 준비 정보 (성명 + 명세서 명칭·파일명)
  const [showPrepPanel, setShowPrepPanel] = useState(true);
  const [prepInfo, setPrepInfo] = useState({
    studentName: '',
    parentName: '',
    titleKr: '',
    titleEn: '',
    fileName: ''
  });

  // FAQ 아코디언 상태
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const steps = track === 'patent' ? PATENT_STEPS : DESIGN_STEPS;
  const activeStepNumber = aiResult?.step_number && aiResult.step_number > 0 ? aiResult.step_number : selectedStep;
  const currentStepMeta = steps.find((s) => s.step === activeStepNumber) || steps[0];

  // 컨테이너 내부에서 실제 영상/이미지가 그려지는 정확한 픽셀 영역 계산
  const recalcMediaBox = useCallback(() => {
    const container = stageContainerRef.current;
    if (!container) return;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (!cw || !ch) return;

    let nw = 0;
    let nh = 0;

    if (isSharing && videoRef.current && videoRef.current.videoWidth > 0) {
      nw = videoRef.current.videoWidth;
      nh = videoRef.current.videoHeight;
    } else if (uploadedPreview) {
      const imgEl = container.querySelector('img[data-preview="true"]');
      if (imgEl && imgEl.naturalWidth > 0) {
        nw = imgEl.naturalWidth;
        nh = imgEl.naturalHeight;
      }
    }

    if (!nw || !nh) {
      setMediaBox(null);
      return;
    }

    const scale = Math.min(cw / nw, ch / nh);
    const rw = nw * scale;
    const rh = nh * scale;
    const left = (cw - rw) / 2;
    const top = (ch - rh) / 2;

    setMediaBox({ left, top, width: rw, height: rh });
  }, [isSharing, uploadedPreview]);

  useEffect(() => {
    recalcMediaBox();
    window.addEventListener('resize', recalcMediaBox);
    return () => window.removeEventListener('resize', recalcMediaBox);
  }, [recalcMediaBox, aiResult]);

  // 한국어 TTS 음성 안내
  const speakText = useCallback(
    (text) => {
      if (!ttsEnabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (lastSpokenRef.current === text) return;
      lastSpokenRef.current = text;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ko-KR';
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    },
    [ttsEnabled]
  );

  // API 키 저장
  const saveApiKey = () => {
    const trimmed = tempKeyInput.trim();
    setApiKey(trimmed);
    try {
      localStorage.setItem('PATENT_COACH_GEMINI_KEY', trimmed);
    } catch {
      // ignore storage error
    }
    setShowKeyModal(false);
    setShareError('');
  };

  // 실제 AI Vision 판독 실행
  const runVisionAnalysis = useCallback(
    async (base64Image) => {
      if (!apiKey) {
        setShareError('Gemini API 키가 필요합니다. 우측 상단 톱니바퀴(설정)에서 API 키를 입력해 주세요.');
        setShowKeyModal(true);
        return;
      }

      setIsAnalyzing(true);
      setShareError('');
      try {
        const result = await analyzeScreenWithGemini({
          apiKey,
          base64Image,
          track,
          prepInfo
        });

        setAiResult(result);
        setLastCaptureTime(new Date().toLocaleTimeString('ko-KR'));

        if (result.step_number >= 1 && result.step_number <= 8) {
          setSelectedStep(result.step_number);
        }

        if (result.is_sensitive_popup) {
          setIsPaused(true);
          speakText('공동인증서 비밀번호 창이 감지되어 화면 감시를 일시 정지했습니다.');
        } else if (result.is_trap_detected && result.warning_message) {
          speakText(`잠깐! 주의하세요. ${result.warning_message}`);
        }
      } catch (err) {
        setShareError(err.message || '화면 분석 중 오류가 발생했습니다.');
        setAutoAnalyze(false);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [apiKey, track, prepInfo, speakText]
  );

  // 실제 브라우저 창 공유 시작 및 전환 (getDisplayMedia)
  const startScreenShare = async () => {
    setShareError('');
    setUploadedPreview(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setShareError(
        '현재 브라우저 또는 미리보기(iframe) 환경에서는 화면공유 API가 제한되어 있습니다. 배포된 웹페이지에서 열거나 스크린샷 업로드(Ctrl+V)를 이용해 주세요.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 5 },
        audio: false
      });

      // 기존 스트림이 있다면 정리 (공유 창 전환 시 깔끔하게 교체)
      if (videoRef.current && videoRef.current.srcObject) {
        const oldTracks = videoRef.current.srcObject.getTracks();
        oldTracks.forEach((t) => t.stop());
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        recalcMediaBox();
      }

      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack) {
        videoTrack.onended = () => {
          stopScreenShare();
        };
      }

      lastPixelHashRef.current = '';
      setIsSharing(true);
      setIsPaused(false);
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        setShareError(
          '화면공유가 취소되었거나 현재 미리보기 창 보안 정책으로 차단되었습니다. Vercel로 배포한 사이트에서는 정상 작동하며, 지금 바로 테스트하려면 특허로 화면을 캡처해 Ctrl+V로 붙여넣어 주세요.'
        );
      } else {
        setShareError(`화면공유 오류: ${err.message}`);
      }
    }
  };

  // 화면공유 종료
  const stopScreenShare = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsSharing(false);
    setIsPaused(false);
    setMediaBox(null);
  };

  // 저해상도 썸네일 픽셀 밝기 비교로 실제 화면 변화 감지
  const computeFramePixelHash = (video) => {
    const diffCanvas = diffCanvasRef.current;
    if (!diffCanvas) return '';
    diffCanvas.width = 32;
    diffCanvas.height = 18;
    const dCtx = diffCanvas.getContext('2d');
    if (!dCtx) return '';
    dCtx.drawImage(video, 0, 0, 32, 18);
    const pixels = dCtx.getImageData(0, 0, 32, 18).data;
    let hash = '';
    for (let i = 0; i < pixels.length; i += 16) {
      const luma = Math.round((pixels[i] + pixels[i + 1] + pixels[i + 2]) / 48);
      hash += luma.toString(16);
    }
    return hash;
  };

  // 공유 중인 비디오 프레임 캡처 및 분석
  const captureVideoAndAnalyze = useCallback(
    async (force = false) => {
      if (!isSharing || isPaused || isAnalyzing || !videoRef.current || !canvasRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video.videoWidth === 0 || video.videoHeight === 0) return;

      recalcMediaBox();

      if (!force) {
        const currentHash = computeFramePixelHash(video);
        if (currentHash && currentHash === lastPixelHashRef.current) return;
        lastPixelHashRef.current = currentHash;
      } else {
        lastPixelHashRef.current = computeFramePixelHash(video);
      }

      const scale = Math.min(1, 1280 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const base64Image = canvas.toDataURL('image/jpeg', 0.78);
      await runVisionAnalysis(base64Image);
    },
    [isSharing, isPaused, isAnalyzing, runVisionAnalysis, recalcMediaBox]
  );

  // 선택적 자동 감시 타이머 (기본 OFF, 8초 주기)
  useEffect(() => {
    if (!isSharing || isPaused || !autoAnalyze) return;
    const timer = setInterval(() => {
      captureVideoAndAnalyze(false);
    }, 8000);
    return () => clearInterval(timer);
  }, [isSharing, isPaused, autoAnalyze, captureVideoAndAnalyze]);

  // 이미지 파일 업로드 처리
  const handleImageFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith('image/')) return;
      if (isSharing) stopScreenShare();
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target?.result;
        if (typeof dataUrl === 'string') {
          setUploadedPreview(dataUrl);
          await runVisionAnalysis(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    },
    [isSharing, runVisionAnalysis]
  );

  // 클립보드 붙여넣기 (Ctrl+V) 지원
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) handleImageFile(file);
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleImageFile]);

  const isFileNameTooLong = prepInfo.fileName.trim().length >= 15;
  const hasInvalidFileNameChars = /[&'.,@|~:#/\\<>$*>`%?!^\s]/.test(prepInfo.fileName.trim());

  // 빨간 동그라미 포인터 위치 스타일 계산
  const getPointerOverlayStyle = () => {
    if (!mediaBox || !Array.isArray(aiResult?.target_box) || aiResult.target_box.length !== 4) {
      return null;
    }
    const [ymin, xmin, ymax, xmax] = aiResult.target_box;
    if ([ymin, xmin, ymax, xmax].some((n) => typeof n !== 'number' || Number.isNaN(n))) return null;

    const clampedYmin = Math.max(0, Math.min(1000, ymin));
    const clampedXmin = Math.max(0, Math.min(1000, xmin));
    const clampedYmax = Math.max(0, Math.min(1000, ymax));
    const clampedXmax = Math.max(0, Math.min(1000, xmax));

    const boxLeft = mediaBox.left + (clampedXmin / 1000) * mediaBox.width;
    const boxTop = mediaBox.top + (clampedYmin / 1000) * mediaBox.height;
    const boxWidth = Math.max(36, ((clampedXmax - clampedXmin) / 1000) * mediaBox.width);
    const boxHeight = Math.max(36, ((clampedYmax - clampedYmin) / 1000) * mediaBox.height);

    const centerX = boxLeft + boxWidth / 2;
    const centerY = boxTop + boxHeight / 2;
    const diameter = Math.max(48, Math.min(180, Math.max(boxWidth, boxHeight) + 18));

    return {
      left: centerX - diameter / 2,
      top: centerY - diameter / 2,
      width: diameter,
      height: diameter,
      labelOnBottom: centerY < mediaBox.top + 60
    };
  };

  const pointerStyle = getPointerOverlayStyle();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  특허로 AI 실시간 출원 코치
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  초·중·고 발명출원 전용
                </span>
              </div>
              <p className="text-xs text-slate-500">
                patent.go.kr 화면공유로 수수료 0원 설정·부모님 삭제·첨부 규칙을 실시간으로 확인합니다
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 트랙 전환 */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => {
                  setTrack('patent');
                  setAiResult(null);
                  setSelectedStep(1);
                  lastPixelHashRef.current = '';
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  track === 'patent'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                특허출원
              </button>
              <button
                onClick={() => {
                  setTrack('design');
                  setAiResult(null);
                  setSelectedStep(1);
                  lastPixelHashRef.current = '';
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  track === 'design'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                디자인출원
              </button>
            </div>

            {/* 음성 경고 토글 */}
            <button
              onClick={() => setTtsEnabled(!ttsEnabled)}
              title={ttsEnabled ? '음성 경고 켜짐' : '음성 경고 꺼짐'}
              className={`p-2.5 rounded-xl border transition ${
                ttsEnabled
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
            >
              {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* 배포용 ZIP 다운로드 */}
            <button
              onClick={() =>
                downloadDeployZip(
                  `// 우측 에디터(App.jsx)의 전체 코드를 이 파일(src/App.jsx)에 붙여넣은 뒤 Vercel에 배포하세요.\n`
                )
              }
              title="Vercel 배포용 프로젝트 ZIP 다운로드"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">배포용 ZIP</span>
            </button>

            {/* API 키 설정 */}
            <button
              onClick={() => {
                setTempKeyInput(apiKey);
                setShowKeyModal(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                apiKey
                  ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  : 'bg-amber-50 border-amber-300 text-amber-800 animate-pulse'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">{apiKey ? 'API 연결됨' : 'API 키 설정'}</span>
            </button>

            {/* 화면공유 시작 버튼 */}
            {!isSharing && (
              <button
                onClick={startScreenShare}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-sm transition"
              >
                <Monitor className="w-4 h-4" />
                <span>특허로 창 공유 시작</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 8단계 진행 타임라인 바 */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 min-w-max">
          {steps.map((s) => {
            const isCurrent = activeStepNumber === s.step;
            const isCompleted = activeStepNumber > s.step;
            const isCritical = s.step === 3 || s.step === 7;
            return (
              <button
                key={s.step}
                onClick={() => setSelectedStep(s.step)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                  isCurrent
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                    isCurrent
                      ? 'bg-white text-indigo-700'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {isCompleted ? '✓' : s.step}
                </span>
                <span>{s.shortTitle}</span>
                {isCritical && !isCurrent && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="중요 확인 단계" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 메인 2-컬럼 작업 영역 */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 좌측 7컬럼: 화면공유 뷰어 + 사전 정보 입력 */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* 화면공유 뷰어 카드 */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
            {/* 뷰어 상단 컨트롤 바 */}
            <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isSharing ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-xs font-bold text-white">실시간 창 공유 연결됨</span>
                    {lastCaptureTime && (
                      <span className="text-[11px] text-slate-400">최근 판독: {lastCaptureTime}</span>
                    )}
                  </>
                ) : uploadedPreview ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                    <span className="text-xs font-bold text-white">스크린샷 이미지 판독 모드</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                    <span className="text-xs font-semibold text-slate-400">특허로 화면 대기 중</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isSharing && (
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
                      onClick={startScreenShare}
                      title="새 팝업 창(출원서 작성기 등)이 열렸을 때 공유 대상을 새 창으로 바꿉니다"
                      className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>공유 창 전환</span>
                    </button>

                    <button
                      onClick={() => setIsPaused(!isPaused)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                        isPaused
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                          : 'bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700'
                      }`}
                    >
                      {isPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
                      <span>{isPaused ? '감시 재개' : '인증서 입력 일시정지'}</span>
                    </button>

                    <button
                      onClick={stopScreenShare}
                      className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      <MonitorOff className="w-3.5 h-3.5" />
                      <span>종료</span>
                    </button>
                  </>
                )}

                {!isSharing && uploadedPreview && (
                  <button
                    onClick={() => {
                      setUploadedPreview(null);
                      setAiResult(null);
                      setMediaBox(null);
                    }}
                    className="text-xs text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-lg"
                  >
                    이미지 닫기
                  </button>
                )}
              </div>
            </div>

            {/* 비디오 / 업로드 스크린샷 스테이지 + AI 빨간 동그라미 포인터 오버레이 */}
            <div
              ref={stageContainerRef}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleImageFile(file);
              }}
              className="relative aspect-video bg-slate-950 flex items-center justify-center overflow-hidden select-none"
            >
              <video
                ref={videoRef}
                onLoadedMetadata={recalcMediaBox}
                className={`w-full h-full object-contain ${isSharing ? 'block' : 'hidden'}`}
                muted
                playsInline
              />
              {!isSharing && uploadedPreview && (
                <img
                  src={uploadedPreview}
                  data-preview="true"
                  onLoad={recalcMediaBox}
                  alt="첨부된 특허로 화면"
                  className="w-full h-full object-contain"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
              <canvas ref={diffCanvasRef} className="hidden" />

              {/* AI 빨간 동그라미 강조 표시 오버레이 */}
              {!isPaused && pointerStyle && (
                <div
                  style={{
                    left: `${pointerStyle.left}px`,
                    top: `${pointerStyle.top}px`,
                    width: `${pointerStyle.width}px`,
                    height: `${pointerStyle.height}px`
                  }}
                  className="pointer-events-none absolute z-20 transition-all duration-300"
                >
                  {/* 바깥쪽 펄스 링 */}
                  <span className="absolute inset-0 rounded-full border-4 border-rose-500 animate-ping opacity-75" />
                  {/* 안쪽 선명한 빨간 동그라미 */}
                  <span className="absolute inset-0 rounded-full border-[4px] border-rose-500 bg-rose-500/15 shadow-[0_0_24px_rgba(244,63,94,0.9)]" />
                  {/* 라벨 말풍선 */}
                  {aiResult?.target_label && (
                    <div
                      className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold shadow-lg border border-rose-300 ${
                        pointerStyle.labelOnBottom ? 'top-full mt-2' : 'bottom-full mb-2'
                      }`}
                    >
                      🎯 {aiResult.target_label}
                    </div>
                  )}
                </div>
              )}

              {/* 공유/이미지 없을 때 안내 화면 */}
              {!isSharing && !uploadedPreview && (
                <div className="p-6 text-center max-w-lg space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-indigo-400">
                    <Monitor className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-white font-bold text-base sm:text-lg">
                      특허로(patent.go.kr) 화면을 공유해 주세요
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {shareError ? (
                        <span className="text-amber-300">{shareError}</span>
                      ) : (
                        <>
                          <strong className="text-indigo-400">[특허로 창 공유 시작]</strong>을 누를 때{' '}
                          <strong className="text-amber-300">[전체 화면]</strong>을 선택하면 출원 도중 새
                          팝업 창이 열려도 창 전환 없이 AI가 끊김 없이 계속 판독합니다.
                        </>
                      )}
                    </p>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      onClick={startScreenShare}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition"
                    >
                      <Monitor className="w-4 h-4" />
                      <span>특허로 창 공유 시작</span>
                    </button>

                    <label className="cursor-pointer flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition">
                      <Upload className="w-4 h-4 text-indigo-400" />
                      <span>스크린샷 이미지 업로드</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFile(file);
                        }}
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    단축키 안내: 특허로 화면 캡처(Win+Shift+S / Cmd+Shift+4) 후 이 화면에{' '}
                    <strong className="text-slate-300">Ctrl+V</strong>를 누르면 바로 판독됩니다.
                  </p>
                </div>
              )}

              {/* 화면공유 중일 때 중앙 하단 큰 검사 버튼 */}
              {isSharing && !isPaused && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30">
                  <button
                    onClick={() => captureVideoAndAnalyze(true)}
                    disabled={isAnalyzing}
                    className="flex items-center gap-2 bg-indigo-600/95 hover:bg-indigo-500 disabled:opacity-60 backdrop-blur text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-xl border border-indigo-400/50 transition"
                  >
                    <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    <span>{isAnalyzing ? 'AI가 현재 화면 판독 중...' : '🔍 현재 화면 AI 검사하기'}</span>
                  </button>
                </div>
              )}

              {/* 인증서 비밀번호 입력 보호 오버레이 */}
              {isSharing && isPaused && (
                <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-3">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h3 className="text-amber-300 font-extrabold text-base">
                    인증서 비밀번호 입력 보호 모드 작동 중
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 max-w-md leading-relaxed">
                    공동인증서 비밀번호나 개인정보를 입력하는 동안 화면 분석을 일시 중지했습니다. 입력이 끝나면 아래 버튼을 눌러 감시를 재개하세요.
                  </p>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="mt-4 flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>입력 완료 · 화면 감시 재개</span>
                  </button>
                </div>
              )}
            </div>

            {/* 뷰어 하단 옵션 바 */}
            <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAnalyze}
                  onChange={(e) => setAutoAnalyze(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
                />
                <span>자동 감시 보조 켜기 (8초마다 화면 변화 시에만 호출, 기본 꺼짐)</span>
              </label>
              <span className="text-[11px] text-slate-500">
                토큰 절약 모드: 버튼을 누를 때만 1회 판독합니다
              </span>
            </div>
          </div>

          {/* 사전 준비 정보 입력 카드 (학생/부모님 성명 + 명세서 명칭·파일명) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <button
              onClick={() => setShowPrepPanel(!showPrepPanel)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <div>
                  <span className="font-bold text-sm text-slate-900">
                    사전 준비 정보 입력 (성명 대조 · 명세서 명칭 · 파일명 자동 검증)
                  </span>
                  <p className="text-xs text-slate-500">
                    학생과 부모님 이름을 적어두면 AI가 로그인·출원인·발명자·법정대리인 화면을 정확히 대조합니다
                  </p>
                </div>
              </div>
              {showPrepPanel ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showPrepPanel && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                {/* 성명 대조 입력칸 2개 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-indigo-50/60 p-3.5 rounded-xl border border-indigo-100">
                  <div>
                    <label className="block text-xs font-bold text-indigo-950 mb-1">
                      학생(출원인·발명자·창작자) 성명
                    </label>
                    <input
                      type="text"
                      value={prepInfo.studentName}
                      onChange={(e) => setPrepInfo({ ...prepInfo, studentName: e.target.value })}
                      placeholder="예: 홍길동 (출원인·발명자에 들어갈 이름)"
                      className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-indigo-950 mb-1">
                      부모님(로그인·법정대리인) 성명
                    </label>
                    <input
                      type="text"
                      value={prepInfo.parentName}
                      onChange={(e) => setPrepInfo({ ...prepInfo, parentName: e.target.value })}
                      placeholder="예: 홍판서 (인증서 로그인 및 법정대리인 이름)"
                      className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* 명세서 명칭 및 파일명 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      발명의 국문 명칭
                    </label>
                    <input
                      type="text"
                      value={prepInfo.titleKr}
                      onChange={(e) => setPrepInfo({ ...prepInfo, titleKr: e.target.value })}
                      placeholder="예: 계량부가 구비된 면 보관용기"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      발명의 영문 명칭 (중괄호 제외)
                    </label>
                    <input
                      type="text"
                      value={prepInfo.titleEn}
                      onChange={(e) => setPrepInfo({ ...prepInfo, titleEn: e.target.value })}
                      placeholder="예: Noodle container having measuring hole"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      첨부할 명세서 파일명 (확장자 제외 권장)
                    </label>
                    <span
                      className={`text-[11px] font-bold ${
                        isFileNameTooLong ? 'text-rose-600' : 'text-slate-400'
                      }`}
                    >
                      {prepInfo.fileName.trim().length} / 14자 이내
                    </span>
                  </div>
                  <input
                    type="text"
                    value={prepInfo.fileName}
                    onChange={(e) => setPrepInfo({ ...prepInfo, fileName: e.target.value })}
                    placeholder="예: 홍길동_면보관용기"
                    className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${
                      isFileNameTooLong || hasInvalidFileNameChars
                        ? 'border-rose-400 bg-rose-50/40'
                        : 'border-slate-200 focus:border-indigo-500'
                    }`}
                  />
                  {isFileNameTooLong && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      ⚠️ 파일명이 15자 이상이면 특허로에서 첨부가 거부됩니다! 14자 이하로 줄여주세요.
                    </p>
                  )}
                  {hasInvalidFileNameChars && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      ⚠️ 파일명에 공백이나 특수문자가 포함되어 있습니다. 밑줄(_)만 사용해 주세요.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 우측 5컬럼: AI 실시간 코칭 & 오류 트러블슈팅 */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* 치명적 오류(Trap) 감지 시 최상단 경고 카드 */}
          {aiResult?.is_trap_detected && (
            <div className="bg-rose-600 text-white rounded-2xl p-5 shadow-xl border-2 border-rose-300">
              <div className="flex items-center gap-2 font-extrabold text-base mb-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>잠깐! 출원 오류를 감지했습니다</span>
              </div>
              <p className="text-sm leading-relaxed font-medium bg-rose-700/60 p-3.5 rounded-xl border border-rose-400/40">
                {aiResult.warning_message}
              </p>
            </div>
          )}

          {/* 연결 오류 안내 */}
          {shareError && !isSharing && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-xs leading-relaxed">
              <div className="font-bold mb-1 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-600" />
                <span>판독 연결 안내</span>
              </div>
              {shareError}
            </div>
          )}

          {/* 현재 단계 코칭 카드 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Layers className="w-3.5 h-3.5" />
                STEP {activeStepNumber} / 8
              </span>
              {isAnalyzing ? (
                <span className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  AI 화면 판독 중...
                </span>
              ) : aiResult ? (
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  AI 화면 연동됨
                </span>
              ) : (
                <span className="text-xs text-slate-400">수동 단계 가이드</span>
              )}
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {aiResult?.step_title || currentStepMeta.title}
              </h2>
              {aiResult?.screen_observation && (
                <p className="text-xs text-slate-500 mt-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <strong className="text-slate-700">AI 화면 판독:</strong> {aiResult.screen_observation}
                </p>
              )}
            </div>

            {/* 지금 바로 할 일 */}
            <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 mb-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>지금 바로 할 일</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                {aiResult?.next_action || currentStepMeta.summary}
              </p>
            </div>

            {/* 단계별 필수 체크리스트 */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500">이 단계 필수 체크리스트</div>
              <ul className="space-y-1.5">
                {currentStepMeta.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                    <span className="w-4 h-4 rounded bg-slate-100 text-slate-600 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 단계별 함정 주의 박스 */}
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-900 leading-relaxed">
              <strong className="font-bold">⚠️ 주의:</strong> {currentStepMeta.trap}
            </div>

            {/* 수동 이전/다음 단계 이동 버튼 */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setSelectedStep((prev) => Math.max(1, prev - 1))}
                disabled={activeStepNumber <= 1}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 disabled:opacity-30 px-2 py-1"
              >
                ← 이전 단계 보기
              </button>
              <button
                onClick={() => setSelectedStep((prev) => Math.min(8, prev + 1))}
                disabled={activeStepNumber >= 8}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 disabled:opacity-30 px-2 py-1"
              >
                다음 단계 보기 →
              </button>
            </div>
          </div>

          {/* 핵심 3원칙 요약 배너 */}
          <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 text-xs space-y-2 shadow-sm">
            <div className="font-bold text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>미성년자 학생 출원 절대 3원칙</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              ① <strong className="text-white">로그인/서명:</strong> 반드시{' '}
              <span className="text-amber-300 font-semibold">부모님 공동인증서</span>로 로그인하고 제출합니다.
            </p>
            <p className="text-slate-300 leading-relaxed">
              ② <strong className="text-white">출원인·발명자:</strong> 부모님 이름을 삭제하고{' '}
              <span className="text-indigo-300 font-semibold">학생 본인 특허고객번호</span>만 넣습니다. (부모님은 법정대리인에만 입력)
            </p>
            <p className="text-slate-300 leading-relaxed">
              ③ <strong className="text-white">수수료 0원:</strong> 감면 탭 체크를 모두 끄고, 면제 탭에서{' '}
              <span className="text-emerald-300 font-semibold">만 6세~19세 미만</span>만 체크해{' '}
              <strong className="text-emerald-300">0원</strong>을 확인합니다.
            </p>
          </div>

          {/* 자주 발생하는 에러(FAQ) 트러블슈팅 아코디언 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900">자주 발생하는 오류 즉시 해결법</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {FAQ_TROUBLESHOOTING.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx}>
                    <button
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-3 text-left flex items-center justify-between gap-2 hover:bg-slate-50 transition"
                    >
                      <span className="text-xs font-bold text-slate-800">{faq.code}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-3.5 text-xs text-slate-600 whitespace-pre-line leading-relaxed bg-slate-50/70">
                        {faq.solution}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* API 키 설정 모달 */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">Gemini API 키 설정</h3>
              <button
                onClick={() => setShowKeyModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Google AI Studio에서 발급받은 Gemini API 키를 입력하세요. 입력한 키는 현재 브라우저의 로컬 저장소에만 보관되며 외부 서버로 전송되지 않습니다.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Gemini API Key</label>
              <input
                type="password"
                value={tempKeyInput}
                onChange={(e) => setTempKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                취소
              </button>
              <button
                onClick={saveApiKey}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>저장 후 닫기</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
