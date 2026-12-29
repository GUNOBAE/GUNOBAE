export type NewsPost = {
  id: string;
  date: string;
  section: "public" | "personal";
  kind: "research" | "build" | "award" | "event" | "education";
  ko: string;
  en: string;
  bodyKo: string;
  bodyEn: string;
  url: string;
  image: string;
};

// Use only the date precision supported by the record. One entry per major outcome.
const originals: NewsPost[] = [
  {
    "id": "kros-winter-school-2026",
    "section": "public",
    "date": "2026-12-23",
    "kind": "education",
    "ko": "제15회 인공지능 및 로보틱스 겨울학교 수료",
    "en": "Completed the 15th AI & Robotics Winter School",
    "bodyKo": "민형기 박사님의 ROS 2·MuJoCo 실습",
    "bodyEn": "ROS 2 and MuJoCo with Dr. Hyung Gi Min",
    "url": "",
    "image": "./work/kros-class.webp"
  },
  {
    "id": "lab",
    "section": "public",
    "date": "2026-12",
    "kind": "research",
    "ko": "고려대학교 MEKATEKA Lab 합류",
    "en": "Joined MEKATEKA Lab at Korea University",
    "bodyKo": "고려대학교 MEKATEKA Lab에 학부연구생으로 합류했습니다.",
    "bodyEn": "I joined MEKATEKA Lab at Korea University as an undergraduate researcher.",
    "url": "https://mekateka.com",
    "image": "./work/mekateka.png"
  },
  {
    "id": "germany",
    "section": "public",
    "date": "2026-08",
    "kind": "education",
    "ko": "독일 부퍼탈대학교 교환학생 과정 수료",
    "en": "Completed my exchange semester in Wuppertal",
    "bodyKo": "독일 부퍼탈대학교에서 한 학기를 마치고 귀국했습니다. 머신러닝과 딥러닝 이론을 공부하며 회귀분석과 신경망을 배웠습니다.",
    "bodyEn": "I returned to Korea after a semester at the University of Wuppertal. I studied machine learning and deep learning, including regression analysis and neural networks.",
    "url": "",
    "image": ""
  },
  {
    "id": "exchange-start",
    "section": "public",
    "date": "2026-04",
    "kind": "education",
    "ko": "독일 부퍼탈대학교에서 교환학생 생활 시작",
    "en": "Began an exchange semester in Germany",
    "bodyKo": "홍익대 교환학생으로 독일 부퍼탈대학교에서 여름 학기를 시작했습니다.",
    "bodyEn": "I began the summer semester at the University of Wuppertal as an exchange student from Hongik University.",
    "url": "",
    "image": ""
  },
  {
    "id": "scholarship",
    "section": "public",
    "date": "2026",
    "kind": "award",
    "ko": "홍익대학교 성적우수 장학금 3회 수혜",
    "en": "Received my third academic excellence scholarship at Hongik",
    "bodyKo": "2021년과 2025년에 이어 2026년에도 홍익대학교 성적우수 장학금을 받았습니다.",
    "bodyEn": "I received an academic excellence scholarship from Hongik University in 2021, 2025 and 2026.",
    "url": "",
    "image": ""
  },
  {
    "id": "camp",
    "date": "2025-08",
    "kind": "award",
    "ko": "홍익대학교 창의융합 디자인공학캠프 2위",
    "en": "Placed second at Hongik University’s Design Engineering Camp",
    "bodyKo": "전공이 다른 팀원들과 함께 대학생들이 일상에서 건강을 챙길 수 있는 아이디어를 제안해 2위를 차지했습니다.",
    "bodyEn": "Our team brought together students from different majors. We placed second with an idea to help university students build healthier daily routines.",
    "url": "",
    "image": "",
    "section": "public"
  },
  {
    "id": "hackathon",
    "section": "public",
    "date": "2025",
    "kind": "event",
    "ko": "제1회 나무엑스 해커톤 본선 진출",
    "en": "Finalist in the first NAMUHX Hackathon",
    "bodyKo": "저희 팀이 제1회 나무엑스(NAMUHX) 해커톤 본선에 진출했습니다.",
    "bodyEn": "My team reached the finals of the first NAMUHX Hackathon.",
    "url": "",
    "image": ""
  },
  {
    "id": "fabrication",
    "section": "public",
    "date": "2025",
    "kind": "award",
    "ko": "디지털 패브리케이션 장려상 수상",
    "en": "Honorable mention in Digital Fabrication",
    "bodyKo": "2025년 디지털 패브리케이션 부문에서 장려상을 받았습니다.",
    "bodyEn": "I received an honorable mention in Digital Fabrication in 2025.",
    "url": "",
    "image": ""
  },
  {
    "id": "atom",
    "section": "public",
    "date": "2024",
    "kind": "event",
    "ko": "홍익대 ATOM 로봇 프로젝트와 신입 부원 교육",
    "en": "Led robotics projects and mentored new ATOM members",
    "bodyKo": "2024년부터 홍익대 로봇 동아리 ATOM에서 3D 프린팅과 Raspberry Pi를 활용한 프로젝트를 이끌었습니다. 신입 부원에게는 3D 모델링과 Arduino 기초를 가르쳤습니다.",
    "bodyEn": "I joined Hongik’s ATOM robotics club in 2024. I led projects using 3D printing and Raspberry Pi and taught new members the basics of 3D modeling and Arduino.",
    "url": "",
    "image": ""
  },
  {
    "id": "rep",
    "date": "2021",
    "kind": "award",
    "ko": "홍익대학교 리더십 장학금 수혜",
    "en": "Leadership scholarship as a class representative",
    "bodyKo": "홍익대학교에서 학생 대표로 활동하며 리더십 장학금을 받았습니다.",
    "bodyEn": "I served as a class representative at Hongik University and received a leadership scholarship.",
    "image": "",
    "url": "",
    "section": "public"
  },
  {
    "id": "expressions",
    "section": "personal",
    "date": "2026-11-27",
    "kind": "build",
    "ko": "BMO 제작과 표정 갤러리 공개",
    "en": "Built BMO and shared its expression gallery",
    "bodyKo": "7인치 화면과 직접 설계한 버튼 보드로 탁상 로봇 BMO를 만들었습니다. BMO가 말하거나 노래할 때 눈과 입이 어떻게 움직이는지 GitHub에 올렸습니다.",
    "bodyEn": "I built BMO with a 7-inch display and a button board I designed. On GitHub, I shared how its eyes and mouth move when it talks or sings.",
    "url": "https://github.com/GUNOBAE/BGH_BMO/commit/e9a2b094e48c6982462abadb39b02556571d80db",
    "image": "./work/bmo.webp"
  },
  {
    "id": "earbud",
    "section": "personal",
    "date": "2026-11",
    "kind": "build",
    "ko": "SO-101 × AmazingHand로 이어폰 집어 옮기기",
    "en": "Picking up an earbud with SO-101 × AmazingHand",
    "bodyKo": "ROS 2에서 5축 로봇팔과 8축 로봇 손을 수동으로 조작해 이어폰을 집어 옮겼습니다. MuJoCo에서는 블록을 들어 목표 지점에 내려놓는 동작을 구현했습니다.",
    "bodyEn": "I manually controlled a five-axis arm and an eight-axis hand in ROS 2 to pick up and move an earbud. In MuJoCo, I programmed the robot to lift a block and set it down at a target position.",
    "url": "",
    "image": "./work/grasp.webp"
  },
  {
    "id": "quad-prototype",
    "section": "personal",
    "date": "2026-03",
    "kind": "build",
    "ko": "17자유도 사족보행 로봇 시제품 제작",
    "en": "Built a 17-DoF quadruped prototype",
    "bodyKo": "네 다리와 머리, 귀, 꼬리를 움직일 수 있는 시제품을 만들었습니다. 실물 로봇으로는 앉았다 일어나는 동작을 구현했고, 지금은 시뮬레이션에서 보행 제어를 연구하고 있습니다.",
    "bodyEn": "I built a quadruped with 12 leg joints and five more for its head, ears and tail. The prototype can sit down and stand up. I’m now studying gait control in simulation.",
    "url": "",
    "image": ""
  },
  {
    "id": "inmoov",
    "section": "personal",
    "date": "2025-10",
    "kind": "build",
    "ko": "손바닥 안에 서보모터 다섯 개를 넣은 InMoov Hand",
    "en": "Built an InMoov Hand with five servos inside the palm",
    "bodyKo": "서보모터 다섯 개가 들어가도록 손바닥과 풀리, 덮개를 다시 설계했습니다. 모터가 낚싯줄을 당겨 손가락을 하나씩 구부리는 방식으로 숫자를 표현했습니다.",
    "bodyEn": "I redesigned the palm, pulleys and cover to fit five servos inside the hand. Each servo pulls a fishing line to bend one finger, so the hand can show numbers.",
    "url": "",
    "image": ""
  },
  {
    "id": "wall-team",
    "section": "personal",
    "date": "2025-09",
    "kind": "build",
    "ko": "스마트폰으로 조종하는 WALL·E 제작",
    "en": "Built a smartphone-controlled WALL·E",
    "bodyKo": "홍익대 팀원 네 명과 함께 chillibasket의 공개 설계를 바탕으로 궤도형 로봇을 만들었습니다. 저는 내부 기판 거치대를 설계하고 냉각팬과 충전 모듈을 장착했습니다.",
    "bodyEn": "Four teammates and I built a tracked robot based on chillibasket’s open design. I designed the circuit board mount and helped install the cooling fan and charging module.",
    "url": "",
    "image": ""
  }
];

export const initialPosts: NewsPost[] = originals.sort((a,b)=>b.date.localeCompare(a.date));

// Full bilingual recap. The activity list uses the short summaries above.
export const winterSchoolRecap = {
  ko: {
    intro: [
      '작년에 민형기 박사님의 책으로 ROS 2와 파이썬, 리눅스를 공부하며 실습 과정을 블로그에 정리했습니다.',
      '겨울학교 포스터에서 박사님 성함을 봤을 땐 이미 신청이 마감된 뒤였습니다. 꼭 한 번 직접 강의를 듣고 싶었는데, 다행히 참가할 기회가 생겼습니다.'
    ],
    topics: [
      ['ROS 2와 MuJoCo', '가상 환경에서 양팔 로봇 제어하기'],
      ['SLAM과 Nav2', '지도를 만들고 장애물을 피해 주행하기'],
      ['MoveIt 2', '컵을 집어 옮기는 로봇팔의 경로 계획하기'],
      ['Robot-Use Agent (RUA)', 'AI가 카메라 영상을 보고 다음 동작을 고르는 방식']
    ],
    closing: [
      '박사님께 제가 만든 시뮬레이션을 보여드리고 궁금했던 점을 여쭤봤습니다. 제 질문 하나하나에 정성껏 답해 주셔서 감사했습니다.',
      '작년에 책을 처음 펼쳤을 때만 해도 저자분과 명함을 주고받게 될 줄은 몰랐습니다. 내년 ROSCon에서 다시 뵙기로 했습니다.'
    ]
  },
  en: {
    intro: [
      'Last year I worked through Dr. Hyung Gi Min’s book on ROS 2, learning Python and Linux along the way. I wrote up the exercises on my blog.',
      'By the time I spotted his name on the Winter School poster, registration had closed. I’d been hoping to take a class with him in person, and luckily I got the chance.'
    ],
    topics: [
      ['ROS 2 and MuJoCo', 'Controlling a dual-arm robot in simulation'],
      ['SLAM and Nav2', 'Mapping a space and navigating around obstacles'],
      ['MoveIt 2', 'Planning the arm movements to pick up and carry a cup'],
      ['Robot-Use Agent (RUA)', 'How an AI agent uses camera images to choose the next action']
    ],
    closing: [
      'I showed Dr. Min a simulation I’d built. I appreciated how much time he took to answer each of my questions.',
      'When I first opened his book last year, I never imagined I’d be exchanging business cards with the author. We agreed to meet again at next year’s ROSCon.'
    ]
  }
} as const;
