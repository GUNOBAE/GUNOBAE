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
    "bodyKo": "작년에는 민형기 박사님의 책을 보며 ROS 2를 공부했는데, 올해는 박사님께 제가 만든 시뮬레이션을 직접 보여드리고 왔습니다.\n\n12월 22일과 23일, 한국로봇학회가 주최한 제15회 인공지능 및 로보틱스 겨울학교에 다녀왔습니다. 처음 ROS 2를 접했을 때는 제 눈높이에 맞는 한글 자료가 드물었는데, 박사님의 책 덕분에 파이썬과 리눅스까지 함께 익혔습니다. 그래서인지 강의실에서 처음 뵀을 때는 꼭 연예인을 뵌 기분이었습니다.\n\n실습은 핑크랩의 로보월드 부스를 MuJoCo로 재현한 환경에서 진행했습니다. ROS 2로 양팔 로봇을 안내 데스크까지 보내 보고, 로봇이 음료대에서 컵을 집어 테이블까지 가져다주는 과정도 살펴봤습니다.\n\n‘MuJoCo는 이미 로봇이 어디 있는지 아는데, 굳이 위치를 다시 계산해야 할까?’ 실습을 하면서 든 의문입니다. 로봇이 정사각형을 따라 한 바퀴 도는 예제를 보니, 시뮬레이터가 아는 위치는 바퀴 회전량으로 추정한 위치가 얼마나 빗나갔는지 확인하는 정답지 역할을 했습니다.\n\n마지막 시간에는 평소 궁금했던 Robot-Use Agent(RUA)도 다뤘습니다. AI가 카메라 영상을 보고 로봇의 동작을 하나 고른 뒤, 그 결과를 확인하고 다음 동작을 정하는 방식입니다.\n\n가장 기억에 남는 건 로봇이 잘 잡고 있던 컵을 굳이 놓고 다시 집은 사례입니다. AI가 확인차 그리퍼를 한 번 더 닫자 로봇이 빈손이라고 잘못 알려 준 겁니다. AI 모델은 그대로 두고, 이때 ‘계속 잡고 있다’고 알려 주도록 코드를 고쳐 해결한 점이 재미있었습니다.\n\n쉬는 시간에는 원격조작에 ROS 2를 쓰면 반응이 느려지지 않을지 여쭤봤습니다. 제 손을 움직인 순간부터 화면에서 로봇의 반응을 보기까지, 어디서 얼마나 지연되는지 직접 재 보고 싶어졌습니다.\n\n수업이 끝난 뒤에는 제가 만든 시뮬레이션을 보여드리며 기구 설계와 회로, 소프트웨어를 두루 다루고 싶다는 말씀도 드렸습니다. 처음부터 다 잘해야 한다는 부담을 내려놓고, 만들고 싶은 로봇을 하나씩 만들며 필요한 기술을 익혀 가도 된다는 말씀이 특히 와닿았습니다.\n\n작년에 책을 처음 펼쳤을 때만 해도 저자분과 명함을 주고받게 될 줄은 몰랐습니다. 제 질문 하나하나에 정성껏 답해 주신 민형기 박사님께 감사드립니다. 내년 ROSCon에서 다시 뵙기로 했는데, 그때는 제가 직접 측정한 결과를 들고 찾아뵙고 싶습니다.",
    "bodyEn": "Last year I learned ROS 2 from a book by Dr. Hyung Gi Min. This year I got to show him a simulation I had built.\n\nOn December 22 and 23, I attended the 15th AI & Robotics Winter School, hosted by the Korea Robotics Society. When I started learning ROS 2, I had trouble finding material in Korean that I could follow. Working through Dr. Min’s book chapter by chapter also helped me learn Python and Linux. Meeting him in the classroom felt a little like meeting a celebrity.\n\nWe worked in a MuJoCo simulation of PinkLAB’s booth at RobotWorld. I used ROS 2 to send a mobile robot with two arms to the information desk. We also looked at how the robot could pick up a cup from the drinks station and carry it to a table.\n\nI kept wondering why we were counting wheel rotations to work out where the robot was when MuJoCo already knew the answer. An example in which the robot drove around a square made it click. The position in the simulator gave us a reference for measuring how far the estimate from the wheels had drifted.\n\nI was particularly curious about the Robot-Use Agent (RUA) covered at the end of the course. The AI looks at a camera image, chooses one of the robot’s available actions, and checks the new view before deciding what to do next.\n\nOne example stuck with me. The robot had a perfectly good grip on a cup, yet it let go and picked it up again. The AI had tried to double-check its grip by closing the gripper a second time. The software mistakenly reported an empty hand. The team kept the same AI model and updated the code to report when the robot was still holding something.\n\nDuring a break, I asked Dr. Min whether using ROS 2 might introduce noticeable lag when operating a robot remotely. I came away wanting to measure the delay at each step, from the moment I move my hand to the moment I see the robot respond on screen.\n\nAfter class, I showed Dr. Min my simulation and told him I wanted to work across mechanical design, electronics, and software. His advice stayed with me. I could start with a robot I wanted to build and pick up the skills I needed along the way, without putting pressure on myself to master everything at once.\n\nWhen I first opened that book last year, I never imagined I would exchange business cards with its author. I’m grateful to Dr. Min for taking the time to answer each of my questions. We agreed to meet again at next year’s ROSCon. By then, I hope to have some measurements of my own to share with him.",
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
