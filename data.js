/**
 * 기말고사 학습 데이터 저장소 (data.js)
 * 추후 과목별 개념(concepts) 및 문제풀이(questions) 자료를 아래 배열에 추가하면
 * 화면에 자동으로 렌더링됩니다.
 *
 * [개념(concepts) 항목 형식]
 * {
 *   id: "kor-c1",
 *   unit: "1단원 · 문학과 삶",
 *   title: "핵심 개념 제목",
 *   summary: "개념 본문 설명 텍스트",
 *   points: ["핵심 포인트 1", "핵심 포인트 2"],
 *   keywords: ["키워드1", "키워드2"]
 * }
 *
 * [문제풀이(questions) 항목 형식]
 * {
 *   id: "kor-q1",
 *   unit: "1단원",
 *   question: "문제 발문 텍스트",
 *   choices: ["선지 1", "선지 2", "선지 3", "선지 4", "선지 5"],
 *   answerIndex: 0, // 정답 선지 번호 (0부터 시작)
 *   explanation: "정답 및 오답 해설 텍스트"
 * }
 */

window.STUDY_DATA = [
  {
    id: "korean",
    name: "국어",
    category: "언어·문학",
    description: "문학 작품 감상, 문법 요소, 읽기와 쓰기 핵심 개념 및 기출 변형 문제",
    concepts: [],
    questions: []
  },
  {
    id: "math",
    name: "수학",
    category: "수리·논리",
    description: "단원별 핵심 공식, 정의, 정리 요약 및 단계별 실전 문제풀이",
    concepts: [],
    questions: []
  },
  {
    id: "ethics",
    name: "도덕",
    category: "인문·윤리",
    description: "도덕적 주체와 시민 윤리, 핵심 사상가 및 가치 판단 사례 정리",
    concepts: [],
    questions: []
  },
  {
    id: "english",
    name: "영어",
    category: "외국어",
    description: "단원별 핵심 어휘·숙어, 주요 문법 구문 및 본문 독해 문제풀이",
    concepts: [],
    questions: [],
    pdfs: {
      concept: [
        { title: "7. Be a Smart Shopper - 본문분석", file: "pdfs/english/u7-text.pdf" },
        { title: "8. Explore the Night Sky - 본문분석", file: "pdfs/english/u8-text.pdf" }
      ],
      quiz: [
        { title: "7. 본문 N제 (1~25번)", file: "pdfs/english/u7-n1.pdf" },
        { title: "7. 본문 N제 (26~50번)", file: "pdfs/english/u7-n2.pdf" },
        { title: "7. 최다빈출 공략 (25문제)", file: "pdfs/english/u7-freq.pdf" },
        { title: "7. 최다오답 공략 (20문제)", file: "pdfs/english/u7-wrong.pdf" },
        { title: "7. 최상위 공략 (15문제)", file: "pdfs/english/u7-top.pdf" },
        { title: "8. 본문 N제 (1~25번)", file: "pdfs/english/u8-n1.pdf" },
        { title: "8. 본문 N제 (26~50번)", file: "pdfs/english/u8-n2.pdf" },
        { title: "8. 최다빈출 공략 (25문제)", file: "pdfs/english/u8-freq.pdf" },
        { title: "8. 최다오답 공략 (20문제)", file: "pdfs/english/u8-wrong.pdf" },
        { title: "8. 최상위 공략 (15문제)", file: "pdfs/english/u8-top.pdf" }
      ]
    }
  },
  {
    id: "history",
    name: "역사",
    category: "인문·사회",
    description: "시대별 주요 사건 흐름, 문화유산, 사료 분석 및 연표 확인 문제",
    concepts: [],
    questions: []
  },
  {
    id: "science",
    name: "과학",
    category: "자연·탐구",
    description: "물리·화학·생명·지구과학 핵심 원리, 탐구 실험 과정 및 그래프 해석",
    concepts: [],
    questions: []
  },
  {
    id: "tech-home",
    name: "기술·가정",
    category: "실과·응용",
    description: "생활 속 기술 시스템, 문제 해결 과정 및 건강한 가정생활 핵심 정리",
    concepts: [],
    questions: []
  }
];

/**
 * 레이아웃 확인용 샘플 템플릿 (상단 '레이아웃 예시 보기' 토글 시에만 표시됨)
 */
window.SAMPLE_TEMPLATE = {
  getConcepts(subjectName) {
    return [
      {
        id: "sample-c1",
        unit: "단원명 표시 영역 (예: 기말고사 시험 범위 1단원)",
        title: `${subjectName} 핵심 개념 카드 레이아웃 예시`,
        summary:
          "추후 자료를 제공해 주시면 이 영역에 핵심 개념의 정의, 배경 설명, 주요 흐름이 읽기 편한 문단 형태로 배치됩니다.",
        points: [
          "시험에 자주 출제되는 핵심 요점이나 공식, 비교 표가 항목별로 정리됩니다.",
          "우측 상단의 '학습 완료' 버튼을 눌러 내가 공부한 개념을 체크하고 진도를 관리할 수 있습니다."
        ],
        keywords: ["핵심키워드1", "핵심키워드2", "기말고사필수"]
      }
    ];
  },
  getQuestions(subjectName) {
    return [
      {
        id: "sample-q1",
        unit: "실전 확인 문제 예시",
        question: `[레이아웃 미리보기] 다음 중 ${subjectName} 기말고사 대비 문제풀이 인터페이스의 기능으로 옳은 것은?`,
        choices: [
          "선지를 클릭하면 즉시 정답 여부와 상세 해설을 확인할 수 있다.",
          "문제를 풀어도 아무런 피드백이 표시되지 않는다.",
          "과목 탭을 이동하면 다른 과목의 문제와 섞여서 표시된다.",
          "모바일 화면에서는 문제를 풀 수 없다."
        ],
        answerIndex: 0,
        explanation:
          "선지를 선택하면 정답(초록색) 또는 오답(붉은색) 피드백이 즉시 표시되며, 아래에 관련 개념과 오답 피하기 해설이 함께 열립니다."
      }
    ];
  }
};
