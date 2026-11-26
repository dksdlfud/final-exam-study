/**
 * 기말고사 학습 데이터 저장소 (data.js)
 * 과목별 개념(concepts) 및 문제풀이(questions / QUIZ_SETS) 자료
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
    category: "외국어 · 천재(이상기)",
    description: "Lesson 7 Be a Smart Shopper · Lesson 8 Explore the Night Sky 전체 핵심 개념 및 기출 220문항",
    concepts: [
      {
        id: "eng-7-1",
        unit: "Lesson 7 · Be a Smart Shopper",
        title: "도입 — Secrets That Shoppers Must Know (쇼핑객이 꼭 알아야 할 비밀)",
        summary:
          "What do you think about when you go shopping? Price might be one thing, but there are actually more things to think about. Here are a few shopping secrets that you must know.\n(쇼핑하러 갈 때 여러분은 무슨 생각을 하나요? 가격이 하나의 요소일 수 있지만, 실제로는 생각해야 할 것들이 더 많습니다. 여기 여러분이 꼭 알아야 할 몇 가지 쇼핑 비밀이 있습니다.)",
        points: [
          "go -ing (~하러 가다): go shopping (쇼핑하러 가다) / when (~할 때, 시간 부사절 접속사)",
          "to부정사의 형용사적 용법: more things to think about (생각해야 할 더 많은 것들) — to부정사구가 앞의 명사를 뒤에서 수식하며 전치사 about을 빠뜨리지 않도록 주의",
          "there are + 복수명사 / Here are + 복수명사: 뒤에 복수명사(more things, a few shopping secrets)가 오므로 동사 are와 수 일치",
          "a few + 셀 수 있는 명사(복수형): a few shopping secrets (몇 가지 쇼핑 비밀) — 셀 수 없는 명사 앞에는 a little을 씀",
          "목적격 관계대명사 that: a few shopping secrets that you must know — 선행사(secrets)가 사물이며 that은 which로 바꾸거나 생략 가능"
        ],
        keywords: ["to부정사 형용사적 용법", "a few + 복수명사", "목적격 관계대명사", "Here are"]
      },
      {
        id: "eng-7-2",
        unit: "Lesson 7 · Be a Smart Shopper",
        title: "본문 1 — The Tricky Price Tags (교묘한 가격표)",
        summary:
          "First, let's imagine Logan at a clothing store. He finds a nice T-shirt that he really likes. The price tag says 40 dollars. Logan thinks that it is expensive. But the next day, he sees that the price is crossed out and the tag says 30 dollars. Logan talks to himself, \"Oh, it's on sale! What a great deal!\" He gets excited and decides to buy it. In fact, 30 dollars is still a lot, but Logan thinks (that) it is a great price!\n(먼저 옷 가게에 있는 Logan을 상상해 보세요. 그는 정말 마음에 드는 멋진 티셔츠를 발견합니다. 가격표에는 40달러라고 쓰여 있습니다. Logan은 그것이 비싸다고 생각합니다. 하지만 다음 날, 가격이 줄 그어 지워져 있고 30달러라고 쓰여 있는 것을 봅니다. \"아, 할인 중이구나! 정말 좋은 거래야!\"라고 혼잣말을 합니다. 그는 신이 나서 구입하기로 결정합니다. 사실 30달러는 여전히 큰 금액이지만, Logan은 그것이 좋은 가격이라고 생각합니다!)",
        points: [
          "목적격 관계대명사 that: a nice T-shirt that he really likes — likes의 목적어가 빠져 있으며 which로 교체 또는 생략 가능",
          "명사절 접속사 that (생략 가능): Logan thinks (that) it is expensive / he sees (that) the price is crossed out / Logan thinks (that) it is a great price — 뒤에 완전한 절이 옴",
          "감탄문: What (+ a/an) + 형용사 + 명사 (+ 주어 + 동사)! → What a great deal! (정말 좋은 거래야!)",
          "주요 표현: talk to oneself (혼잣말하다), on sale (할인 중인), be crossed out (줄이 그어져 지워지다), get + 형용사 (~해지다, gets excited), decide + to부정사 (~하기로 결정하다)",
          "금액의 단수 취급: 30 dollars is still a lot — 금액 전체를 하나의 단위로 보아 단수 동사 is 사용",
          "핵심 원리 (앵커링 효과): 처음 본 정가(40달러)가 기준점이 되어 할인된 30달러도 여전히 비싼데 합리적이라고 착각함"
        ],
        keywords: ["목적격 관계대명사", "감탄문 What", "접속사 that", "decide to", "30 dollars is"]
      },
      {
        id: "eng-7-3",
        unit: "Lesson 7 · Be a Smart Shopper",
        title: "본문 2 — Half Empty, Half Full? (반이 비어 있는가, 반이 차 있는가?)",
        summary:
          "Now, meet Mia who is looking for a little cheese for her sandwich. She has to choose between two types of cheese. One says \"20% Fat,\" and the other says \"80% Fat-Free.\" Mia picks up the 80% fat-free cheese. She says to herself, \"I think (that) it's healthier!\" She feels proud of the choice that she makes. However, Mia does not know (that) the words are tricking her. Both types of cheese are actually the same!\n(이제 샌드위치에 넣을 약간의 치즈를 찾고 있는 Mia를 만나 보세요. 그녀는 두 종류의 치즈 중 선택해야 합니다. 하나는 '20% 지방', 다른 하나는 '80% 무지방'이라고 적혀 있습니다. Mia는 80% 무지방 치즈를 집어 들고 \"더 건강에 좋은 것 같아!\"라고 혼잣말하며 선택에 자부심을 느낍니다. 하지만 이 단어들이 그녀를 속이고 있다는 것을 모릅니다. 두 종류의 치즈는 사실 같습니다!)",
        points: [
          "주격 관계대명사 who: meet Mia who is looking for ~ — 선행사 Mia가 사람·3인칭 단수이므로 단수 동사 is 사용",
          "a little + 셀 수 없는 명사: a little cheese (약간의 치즈) — 셀 수 없는 명사(cheese, water, milk, time, news, information)에는 few/a few 불가, little(거의 없는)과 a little(약간의) 구별 필수",
          "between vs. among: choose between two types of cheese (둘 사이에는 between, 셋 이상 사이에는 among)",
          "One ~, the other ...: 정해진 둘 중 '하나는 ~, 나머지 다른 하나는 ...'을 가리킬 때 반드시 정관사 the를 붙여 the other 사용 (another 불가)",
          "재귀대명사: She says to herself (주어와 목적어가 같으므로 her가 아닌 herself)",
          "감각동사 feel + 형용사: feels proud of ~ (~을 자랑스럽게 느끼다) / 목적격 관계대명사: the choice that she makes",
          "동사의 수 일치: Both types of cheese are actually the same! — 진짜 주어는 복수명사 Both types이므로 복수 동사 are 사용 (cheese만 보고 is 쓰지 않도록 주의)",
          "핵심 원리 (프레이밍 효과): '20% Fat'과 '80% Fat-Free'는 성분상 완전히 같지만 긍정적 표현 때문에 더 건강하다고 착각함"
        ],
        keywords: ["주격 관계대명사 who", "a little vs a few", "One ~ the other", "재귀대명사", "Both types are"]
      },
      {
        id: "eng-7-4",
        unit: "Lesson 7 · Be a Smart Shopper",
        title: "본문 3 & 결론 — Lost in Flavors (맛 속에서 길을 잃다)",
        summary:
          "Lastly, imagine Yena at an ice cream shop with many kinds of ice cream flavors. Exciting, right? Well, not for Yena. She feels stressed because there are so many options. So, Yena decides to ask the friendly clerk Andy for help. Andy recommends the top five flavors that everyone loves. Yena easily makes a decision with just a few options. She leaves the store with a smile and realizes that fewer choices can be better.\nRemember these secrets when you go shopping. They will guide you to make wiser decisions.\n(마지막으로 여러 종류의 맛이 있는 아이스크림 가게의 Yena를 상상해 보세요. 선택지가 너무 많아 스트레스를 받자 친절한 점원 Andy에게 도움을 요청합니다. Andy가 모두가 좋아하는 상위 5가지 맛을 추천해 주자 Yena는 몇 가지 선택지 중에서 쉽게 결정하고, 더 적은 선택지가 더 나을 수 있다는 것을 깨닫습니다. 쇼핑할 때 이러한 비밀들을 기억하세요. 더 현명한 결정을 내리도록 안내해 줄 것입니다.)",
        points: [
          "many + 복수명사: many kinds of ~ / so many options (셀 수 있는 복수명사 앞에는 many, 불가산명사 앞에는 much)",
          "감정분사 stressed: 주어(She)가 스트레스를 '받는' 상태이므로 과거분사 stressed 사용 (stressing 불가)",
          "동격 & 어휘: the friendly clerk Andy (동격), friendly (명사 friend + -ly → 형용사 '친절한'), ask A for help (A에게 도움을 요청하다)",
          "목적격 관계대명사 that: the top five flavors that everyone loves — 선행사가 사물이므로 that/which 가능 (who 불가)",
          "비교급 수 일치: fewer choices can be better — 셀 수 있는 복수명사 choices 앞에는 less가 아니라 few의 비교급 fewer 사용",
          "지시형용사의 수 일치: these secrets (복수명사 secrets 앞에는 this가 아닌 these)",
          "5형식 guide + 목적어 + to부정사: guide you to make wiser decisions (여러분이 더 현명한 결정을 내리도록 이끌다)",
          "True/False 핵심 체크: ① 가격만 생각하면 된다(F) ② Logan은 첫날 비싸서 안 샀다(T) ③ Mia는 샌드위치용 치즈를 찾았다(T) ④ 두 치즈의 지방 함량은 다르다(F) ⑤ Yena는 맛이 많아서 기뻤다(F) ⑥ Andy는 인기 상위 5가지 맛을 추천했다(T)"
        ],
        keywords: ["fewer vs less", "stressed", "guide + O + to-V", "these + 복수명사", "선택 과부하"]
      },
      {
        id: "eng-7-5",
        unit: "Lesson 7 · Be a Smart Shopper",
        title: "핵심 의사소통 & 추가 지문 (쇼핑 대화 · 제품 추천 글)",
        summary:
          "7단원 대화문(야구 모자, 배낭, Alex 생일 케이크 구매)과 추천 글(여행용 머그컵, 재킷, 운동화)에서 반복 출제되는 핵심 표현과 구조를 정리했습니다.",
        points: [
          "추천 요청하기: Can you recommend a baseball cap / a birthday cake for me(us)? / Do you have any other suggestions?",
          "제안·추천하기: How about this red baseball cap? (It's perfect for sunny days.) / How about this blue backpack? (It's 20 dollars and quite popular right now.)",
          "가격 묻기 & 조건 말하기: How much is it? / I'm looking for something cheaper. (-thing으로 끝나는 대명사는 형용사가 뒤에서 수식)",
          "구매 결정하기: Great! I'll take it (with the candles). / Sounds great! I'll go for it.",
          "혼동 어휘 주의: quite (꽤, 상당히 — 부사) vs. quiet (조용한 — 형용사)",
          "케이크 대화 세부 내용: Alex가 당근을 좋아하지 않아 당근 케이크 거절 → 인기 있는 딸기 케이크($20) + 생일 초($5) = 총 $25 구매 (준호 심경: undecided → resolved)",
          "제품 추천 글 구조 (여행용 머그컵 / 재킷): 추천(I recommend ~) → 장점 1(First, 손잡이/따뜻함) → 장점 2(Another thing that I like is ~, 큰 크기/스타일) → 단점(However, there's one problem: 색상이 초록·흰색 2가지뿐 / 후드 없음) → 마무리(But still, I'm really happy with ~)"
        ],
        keywords: ["Can you recommend", "something cheaper", "quite vs quiet", "I'll take it", "추천 글 구조"]
      },
      {
        id: "eng-8-1",
        unit: "Lesson 8 · Explore the Night Sky",
        title: "도입 — Tales of the Big Dipper (북두칠성 이야기)",
        summary:
          "Look up at the sky at night, and you will find seven bright stars in the north. If you connect them, they form the shape of a big spoon. People call it the Big Dipper. There are many stories about it around the world. Here are two of them.\n(밤에 하늘을 올려다보세요, 그러면 북쪽에서 일곱 개의 밝은 별을 발견할 것입니다. 그것들을 연결하면 큰 숟가락 모양을 이룹니다. 사람들은 그것을 북두칠성이라고 부릅니다. 전 세계적으로 그것에 관한 많은 이야기가 있습니다. 여기 그것들 중 두 가지가 있습니다.)",
        points: [
          "명령문, and ~ (~해라, 그러면 …할 것이다): Look up at the sky at night, and you will find ~ = If you look up at the sky at night, you will find ~ (반대: 명령문, or ~ = ~해라, 그렇지 않으면 …할 것이다)",
          "조건의 접속사 if (~한다면): If you connect them, they form ~ (if절이 앞에 오면 콤마(,) 사용; 조건절에서는 미래 일도 현재시제 사용!)",
          "5형식 동사 call A B (A를 B라고 부르다): People call it the Big Dipper. — 목적격보어 앞에 전치사 as를 쓰지 않도록 주의",
          "There are / Here are + 복수명사: There are many stories / Here are two of them — 뒤 명사 수에 맞춰 is/are 결정",
          "글의 목적 & 흐름: 북쪽 밤하늘의 북두칠성 모양을 소개하고, 이어서 전 세계 설화 중 두 가지(한국·미국 원주민)를 소개하려는 도입부"
        ],
        keywords: ["명령문, and ~", "조건 접속사 if", "call A B", "There are", "Big Dipper"]
      },
      {
        id: "eng-8-2",
        unit: "Lesson 8 · Explore the Night Sky",
        title: "본문 1 — 한국 설화: 일곱 형제와 북두칠성",
        summary:
          "In Korea, there is a story about seven brothers and the Big Dipper. Once upon a time, seven brothers lived with their sick mom. They heard (that) there was a water spring over the mountain. People said (that) the water could heal sickness. So, the brothers walked a long and hard path over the mountain to get the water. They gave it to their mom, and she finally got well. The Sky Emperor was touched by their love for their mom. Later, he turned the seven brothers into seven stars. These stars formed a big spoon shape in the night sky. If you see the Big Dipper, you can think of the seven brothers' love for their mom.",
        points: [
          "접속사 that의 생략: They heard (that) there was ~ / People said (that) the water could heal ~ (목적어 역할 명사절)",
          "to부정사의 부사적 용법(목적: ~하기 위해): walked a long and hard path ... to get the water (= in order to / so as to get)",
          "수동태 (be + p.p. + by): The Sky Emperor was touched by their love for their mom. (감동을 '받은' 것이므로 touching 불가! 능동태: Their love for their mom touched the Sky Emperor.)",
          "다의어 touch: ① 감동시키다(본문) ② 만지다 ③ 닿다 ④ keep in touch (연락을 유지하다)",
          "주요 표현: Once upon a time (옛날 옛적에), get well (병이 낫다), turn A into B (A를 B로 바꾸다), seven brothers' love (-s 복수명사 소유격은 -s')",
          "조건 부사절의 시제: If you see the Big Dipper, you can think of ~ (조건절에 will see 사용 금지!)",
          "지시형용사 수 일치: These stars (복수명사 앞에는 this가 아니라 these)"
        ],
        keywords: ["to부정사 부사적 용법(목적)", "수동태 be touched by", "turn A into B", "조건절 현재시제", "다의어 touch"]
      },
      {
        id: "eng-8-3",
        unit: "Lesson 8 · Explore the Night Sky",
        title: "본문 2 — 미국 원주민 설화: 모호크족 삼 형제와 거대한 곰",
        summary:
          "Native Americans have also told a special story about the Big Dipper. A long time ago, the Mohawk people found the tracks of a giant bear. This bear was taking all their food, so people were very hungry. It was difficult to catch the bear. Everyone was just scared. One night, three brothers of the Mohawk all had the same dream of catching the bear. They became brave and followed its tracks for many months to the world's end. There they saw the bear jump into the sky, and they jumped after it. Now, when you see the night sky, you can see the three brothers still chasing the bear.",
        points: [
          "현재완료 (have + p.p.): Native Americans have also told ~ (예전부터 지금까지 계속 전해 왔다 — 계속 용법)",
          "가주어 it ~ 진주어 to부정사: It was difficult to catch the bear. (동명사 catching 불가! 비인칭 주어·대명사 it과 구별하는 문제 최다빈출)",
          "가주어 it 의미상 주어: It is amazing for him to speak five languages. (for + 목적격 + to부정사)",
          "Everyone은 단수 취급: Everyone was just scared. (were 불가)",
          "dream of + 동명사(-ing): had the same dream of catching the bear (전치사 of 뒤에는 동명사)",
          "소유격 its & 기간 전치사 for: followed its tracks for many months (it 불가, 숫자·단위 기간에는 during이 아니라 for)",
          "5형식 지각동사 see + 목적어 + 동사원형 / 현재분사(-ing): saw the bear jump into the sky / see the three brothers still chasing the bear (진행 강조)"
        ],
        keywords: ["가주어 it ~ 진주어 to-V", "지각동사 see", "dream of -ing", "for vs during", "Everyone was"]
      },
      {
        id: "eng-8-4",
        unit: "Lesson 8 · Explore the Night Sky",
        title: "본문 3 & 결론 — 전 세계의 다양한 별자리 이야기",
        summary:
          "As we have seen, people around the world create different and interesting stories about the same stars. What new story can you imagine about the Big Dipper? Maybe people in the future will enjoy your story.\n(우리가 보았듯이, 전 세계 사람들은 같은 별에 대해 다양하고 흥미로운 이야기를 만들어 냅니다. 여러분은 북두칠성에 대해 어떤 새로운 이야기를 상상할 수 있나요? 어쩌면 미래의 사람들이 여러분의 이야기를 즐길지도 모릅니다.)",
        points: [
          "접속사 as의 쓰임: As we have seen (~하듯이, ~하는 바와 같이 — 양태). 이유(~때문에), 시간(~할 때), 비례(~함에 따라)와 구별 출제!",
          "바꿔 쓰기: As we have seen, people ... create ~ = We have seen that people ... create ~",
          "수 일치 & 시제: people around the world create (복수 주어 → create) / in the future will enjoy (미래 부사구 → will enjoy)",
          "의문형용사 what: What new story can you imagine ~? (what이 뒤의 new story를 직접 수식하므로 관사 a를 넣지 않음)",
          "if ~ not = unless 전환: You will get sick if you don't eat well. = You will get sick unless you eat well.",
          "True/False 핵심 체크: ① 북쪽 7별을 이으면 큰 숟가락 모양(T) ② 큰 숟가락 이야기가 많다(F, 북두칠성 이야기) ③ 샘물이 어머니를 고쳤다(T) ④ 어머니와 아들을 별로 바꿨다(F, 아들 7명만) ⑤ 모호크족이 곰을 쉽게 잡았다(F) ⑥ 전 세계에 같은 별에 대한 다른 이야기가 있다(T)"
        ],
        keywords: ["접속사 as (~하듯이)", "의문형용사 what", "unless = if not", "True/False 체크"]
      },
      {
        id: "eng-8-5",
        unit: "Lesson 8 · Explore the Night Sky",
        title: "핵심 의사소통 & 추가 지문 (과학 캠프 · 우주 박물관 · 쌍둥이자리)",
        summary:
          "8단원 대화문(학교 과학 캠프, Daniel Baker 책 사인회, 다큐멘터리 Black Holes, 영화 Space Travel, 새 우주 박물관)과 Jake의 쌍둥이자리(Gemini) 글 핵심 표현입니다.",
        points: [
          "알고 있는지 묻기: Have you heard about ~? (Yes, I have. / No, I haven't. What's it about?)",
          "기대 표현하기: I'm looking forward to + 명사/동명사(-ing)! (주의: to가 전치사이므로 watching it 사용, watch 불가!) — 유사 표현: I can't wait to watch it / I'm dying to watch it",
          "학교 과학 캠프 세부 내용: 12월 10일(on December 10th — 특정 날짜 앞 전치사 on) 밤 야외 진행 → 일기예보(weather forecast)상 맑은 하늘 → 따뜻한 옷(warm clothes; cloth '천' 불가) 필요 → 망원경(telescopes)으로 별과 달 관측 (Kate: 옛날이야기 속 달 토끼 찾고 싶음)",
          "Daniel Baker 사인회: 이번 주말 서점, 책 제목 Stories of Colorful Stars, 소년은 과학 시간에 제목을 들어봄, 소녀는 아직 다녀오지 않았고 기대 중",
          "Jake의 쌍둥이자리(Gemini): 새 이름 \"Best Friends\" — 손을 잡고 있는 두 사람처럼 보임(two people who are holding hands), 아름다운 우정 덕분에 하늘에 그려짐(so they were drawn), 하늘에서 보면 친구와의 좋은 추억을 떠올리자, It's exciting to make new stories (가주어 it + 사물/상황 감정은 exciting)"
        ],
        keywords: ["Have you heard about", "look forward to -ing", "on + 날짜", "clothes vs cloth", "Gemini Best Friends"]
      }
    ],
    questions: []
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
