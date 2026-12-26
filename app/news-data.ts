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
    "bodyKo": "독일 부퍼탈대학교에서 한 학기 동안 회귀분석과 신경망을 비롯한 머신러닝·딥러닝 이론을 공부하고 귀국했습니다.",
    "bodyEn": "I returned to Korea after a semester at the University of Wuppertal, where I studied machine learning and deep learning, including regression and neural networks.",
    "url": "",
    "image": ""
  },
  {
    "id": "exchange-start",
    "section": "public",
    "date": "2026-04",
    "kind": "education",
    "ko": "독일 부퍼탈대학교 교환학생 파견",
    "en": "Began an exchange semester in Germany",
    "bodyKo": "홍익대학교 교환학생으로 독일 부퍼탈대학교에서 여름학기를 시작했습니다.",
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
    "en": "Three academic excellence scholarships at Hongik",
    "bodyKo": "2021년과 2025년에 이어 2026년에도 홍익대학교 성적우수 장학금을 받았습니다.",
    "bodyEn": "Hongik University awarded me an academic excellence scholarship in 2026, following awards in 2021 and 2025.",
    "url": "",
    "image": ""
  },
  {
    "id": "camp",
    "date": "2025-08",
    "kind": "award",
    "ko": "홍익대학교 창의융합 디자인공학캠프 2위",
    "en": "Placed second at Hongik University’s Design Engineering Camp",
    "bodyKo": "다른 전공의 팀원들과 대학생의 건강한 일상을 돕는 아이디어를 제안해 2위를 받았습니다.",
    "bodyEn": "My teammates and I drew on our different majors to design a proposal for student well-being. Our team took second place.",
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
    "bodyKo": "제1회 나무엑스(NAMUHX) 해커톤에서 본선 진출팀으로 선정됐습니다.",
    "bodyEn": "My team qualified for the final round of the inaugural NAMUHX Hackathon.",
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
    "ko": "홍익대 ATOM 로봇 프로젝트 주도 및 신입 부원 교육",
    "en": "Led robotics projects and mentored new ATOM members",
    "bodyKo": "2024년부터 홍익대 로봇 동아리 ATOM에서 3D 프린팅과 Raspberry Pi를 활용한 프로젝트를 이끌고 신입 부원에게 3D 모델링과 Arduino 기초를 가르쳤습니다.",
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
    "ko": "BMO 실물 제작과 표정 갤러리 공개",
    "en": "Built a desktop BMO and published its expression gallery",
    "bodyKo": "7인치 화면과 직접 설계한 버튼 보드를 갖춘 탁상 로봇을 만들었습니다. 대화와 노래에 따라 달라지는 눈과 입의 움직임은 GitHub에 공개했습니다.",
    "bodyEn": "I built a desktop robot with a seven-inch display and a custom button board. I published its facial expressions for conversation and singing on GitHub.",
    "url": "https://github.com/GUNOBAE/BGH_BMO/commit/e9a2b094e48c6982462abadb39b02556571d80db",
    "image": "./work/bmo.webp"
  },
  {
    "id": "earbud",
    "section": "personal",
    "date": "2026-11",
    "kind": "build",
    "ko": "SO-101 × AmazingHand로 실물 파지·이송 성공",
    "en": "Grasped and transferred an earbud with SO-101 × AmazingHand",
    "bodyKo": "5축 로봇팔과 8축 로봇 손을 ROS 2로 함께 제어해 이어폰을 집어 옮겼습니다. 실제 로봇은 수동으로 조작했고, MuJoCo에서는 블록을 들어 목표 지점에 내려놓는 동작을 구현했습니다.",
    "bodyEn": "I manually controlled a five-axis arm and eight-axis hand together in ROS 2 to pick up and move an earbud. In MuJoCo, I implemented a separate block transfer sequence.",
    "url": "",
    "image": "./work/grasp.webp"
  },
  {
    "id": "quad-prototype",
    "section": "personal",
    "date": "2026-03",
    "kind": "build",
    "ko": "17자유도 사족보행 로봇 시제품 제작",
    "en": "Built a 17-axis quadruped prototype",
    "bodyKo": "다리 네 개와 머리, 귀, 꼬리가 움직이는 시제품을 제작했습니다. 실제 로봇은 앉기와 일어서기를 구현했고, 보행 제어는 시뮬레이션에서 연구하고 있습니다.",
    "bodyEn": "I built a quadruped with twelve leg joints and five more for the head, ears and tail. The physical prototype sits and stands. I study walking in simulation.",
    "url": "",
    "image": ""
  },
  {
    "id": "inmoov",
    "section": "personal",
    "date": "2025-10",
    "kind": "build",
    "ko": "손바닥에 구동부를 내장한 InMoov Hand 제작",
    "en": "Built an InMoov Hand with five servos inside the palm",
    "bodyKo": "InMoov의 손바닥과 풀리, 덮개를 다시 설계해 서보 다섯 개를 손 안에 넣었습니다. 손가락마다 낚싯줄을 당겨 숫자를 표현할 수 있게 만들었습니다.",
    "bodyEn": "I redesigned the palm, pulleys and cover to house five servos in the hand. Each servo pulls a tendon so the fingers can form number gestures.",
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
    "bodyKo": "홍익대 팀원 네 명과 함께 chillibasket의 공개 설계를 바탕으로 궤도형 로봇을 만들었습니다. 내부 기판 거치대를 설계하고 냉각팬과 충전 모듈을 통합했습니다.",
    "bodyEn": "Four teammates and I built a tracked robot based on chillibasket’s open design. I designed the electronics mount and helped integrate the fan and charging module.",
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
