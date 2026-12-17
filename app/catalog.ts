export type ID='so'|'bmo'|'r3'|'wall'|'tendon'|'fox';
export const account='https://github.com/GUNOBAE';
export const ongoing:ID[]=['so','bmo','r3'];
type Media=[string,string,string];
type Credit=[name:string,link:string];
export type Project={
 id:ID,title:string,ko:string,en:string,repo?:string,year:string,media:Media[],
 photo:string,cover:string,description:[string,string],tech:string[],credits:Credit[],log?:string
};
export const projects:Project[]=[
 {
  id:'so',title:'SO-101 × AmazingHand',year:'2026',
  ko:'5축 로봇팔과 8축 로봇 손의 통합 제어',en:'Integrating a five-axis arm and an eight-axis hand',
  repo:'BGH_AmazingHand-Enhanced-Build',cover:'./models/so.webp',photo:'so-photo',
  description:[
   '직접 출력하고 조립한 SO-101 로봇팔에 손가락 네 개를 갖춘 AmazingHand 왼손을 연결했습니다. ROS 2에서 팔과 손을 함께 제어해 실제 이어폰을 집어 옮겼습니다. MuJoCo에서는 한 변이 36 mm인 블록을 52 mm 들어 올려 91 mm 옮기는 동작을 검증했습니다.',
   'I printed and assembled the SO-101 arm and a four-fingered left AmazingHand. I linked their controls in ROS 2 and manually picked up and moved an earbud. In MuJoCo, the hand lifted a 36 mm cube by 52 mm and moved it 91 mm.'
  ],
  tech:['ROS 2 Jazzy','MuJoCo','Python','STS3215','3D printing'],
  credits:[
   ['TheRobotStudio · SO-101','https://github.com/TheRobotStudio/SO-ARM100'],
   ['Pollen Robotics · AmazingHand','https://github.com/pollen-robotics/AmazingHand'],
   ['Seeed Studio · SO-ARM × AmazingHand','https://wiki.seeedstudio.com/soarm_amazinghand_teleop/'],
   ['Juxi Technology · Pick dataset','https://huggingface.co/datasets/Juxi-Technology/soarm_amazing_hand_pick']
  ],
  media:[
   ['so-photo','SO-101과 AmazingHand를 결합한 실물','The assembled SO-101 and left AmazingHand'],
   ['sim.mp4','MuJoCo에서 블록 집어 옮기기','Pick and place in MuJoCo'],
   ['amazing','손가락 네 개를 조립한 왼손','The four-fingered left hand'],
   ['fingers','AmazingHand의 링크와 손목 구조','AmazingHand linkage and wrist assembly']
  ]
 },
 {
  id:'bmo',title:'BMO',year:'2026',ko:'목소리와 표정으로 대화하는 탁상 로봇',en:'A desktop companion with an expressive face',
  repo:'BGH_BMO',cover:'./models/bmo.webp',photo:'bmo-photo',
  description:[
   '7인치 화면에 맞춰 몸체를 다시 설계하고, 전면 버튼 배치에 맞춰 RP2040 기반 입력 보드를 제작했습니다. Raspberry Pi 5에서 대화 음성과 입 모양, 자막을 동기화했습니다. 여섯 가지 표정과 눈동자 움직임으로 듣고 생각하는 상태를 보여 줍니다.',
   'I redesigned the body around a 7-inch screen and built an RP2040 board to match the front buttons. A Raspberry Pi 5 synchronizes speech, mouth movements and captions. Six expressions and subtle eye movements show when the robot is listening or thinking.'
  ],
  tech:['Raspberry Pi 5','RP2040','KiCad','Python','HRI'],
  credits:[['brenpoly · Be More Agent','https://github.com/brenpoly/be-more-agent']],
  media:[
   ['bmo-photo','7인치 화면과 전면 버튼, 발 받침을 조립한 BMO','The assembled BMO with its 7-inch display and front keys'],
   ['bmo.mp4','버튼 입력과 화면 반응 테스트','Button and display test'],
   ['pcb','전면 버튼용 제어 보드','Custom button board'],
   ['fit','전면 패널 안쪽의 부품 배치','Front panel layout']
  ]
 },
 {
  id:'r3',title:'Quadruped R3',year:'2026',ko:'17자유도 사족보행 로봇',en:'A 17-DoF quadruped robot',
  repo:'quadruped_robot_bgh',cover:'./work/robot.webp',photo:'r3-photo',
  description:[
   '네 다리에 12축, 머리와 귀, 꼬리에 5축을 배치했습니다. 시제품으로 다리 구동과 자세 제어를 시험한 뒤, 서보 배선을 줄이기 위해 전용 제어 보드와 앞쪽 10포트, 뒤쪽 7포트의 분배 보드를 설계했습니다. 현재는 시뮬레이션에서 보행 제어를 연구하고 있습니다.',
   'I built a quadruped with twelve leg joints and five more for the head, ears and tail. After testing posture control on a prototype, I designed a controller and two distribution boards with ten front ports and seven rear ports. I now study locomotion in simulation.'
  ],
  tech:['KiCad','Raspberry Pi 5','ROS 2','MuJoCo','PPO'],
  credits:[['Raspberry Pi · HAT / RP2350A','https://github.com/GUNOBAE/quadruped_robot_bgh/blob/main/hardware/robot_hat/rev_b/docs/SOURCES.md']],
  media:[
   ['r3-photo','사족보행 로봇 시제품과 전면 디스플레이','Physical prototype and front display'],
   ['quad.mp4','초기 시제품의 다리 구동 시험','Leg actuation on an early prototype'],
   ['layout','제어 보드의 부품 배치','Controller layout'],
   ['gerber','제어 보드 배선','Controller routing']
  ]
 },
 {
  id:'fox',title:'Fox Robot',year:'2026',ko:'여우 로봇을 새긴 다색 3D 프린팅 명함',en:'A multicolor 3D-printed business card',
  cover:'./fox/front.svg',photo:'./fox/back.svg',
  description:[
   '86 × 50 mm 명함의 앞면에 여우 로봇과 QR 코드를, 뒷면에 연락처를 배치했습니다. 0.2 mm와 0.4 mm 노즐로 다색 출력할 때 가는 획이 끊기거나 색이 겹치지 않도록 글자 두께와 흰색 바탕의 여백을 조정했습니다.',
   'I put a robotic fox and QR code on the front of an 86 × 50 mm business card, with contact details on the back. I adjusted stroke widths and margins around the white areas to keep fine lines intact in multicolor prints with 0.2 mm and 0.4 mm nozzles.'
  ],
  tech:['CAD','FDM','Bambu Studio','Multicolor printing'],credits:[],
  media:[['./fox/front.svg','앞면 · 여우 로봇과 QR 코드','Front · robotic fox and QR code'],['./fox/back.svg','뒷면 · 연락처','Back · contact details']]
 },
 {
  id:'wall',title:'WALL·E',year:'2025',ko:'스마트폰으로 조종하는 궤도형 로봇',en:'A smartphone-controlled tracked robot',
  repo:'WALL-E',cover:'./models/wall.webp',photo:'wall-photo',log:'https://blog.naver.com/zmmm777/224008998122',
  description:[
   '홍익대학교 팀원 네 명과 함께 chillibasket의 공개 설계를 바탕으로 스마트폰으로 조종하는 로봇을 제작했습니다. 내부 기판 거치대를 직접 설계하고, 배터리 전압을 표시하는 OLED와 USB-C 충전 모듈, 후면 냉각팬을 통합했습니다.',
   'Our five-person team at Hongik University adapted chillibasket’s open design into a robot that drives and gestures under smartphone control. I designed the electronics mount and helped integrate an OLED battery monitor, USB-C charging and a rear cooling fan.'
  ],
  tech:['Raspberry Pi','Arduino','Fusion','OLED','3D printing'],
  credits:[['chillibasket · WALL-E Robot Replica (STL)','https://www.thingiverse.com/thing:3703555'],['chillibasket · 3D Printed WALL·E','https://wired.chillibasket.com/3d-printed-wall-e/'],['chillibasket · walle-replica','https://github.com/chillibasket/walle-replica'],['BGH Hongik · WALL·E Remix','https://www.thingiverse.com/thing:7141470']],
  media:[
   ['wall-photo','전면 커버를 연 모습과 내부 배선','Front hatch open, showing the electronics'],
   ['wall.mp4','팀에서 제작한 WALL·E 구동 영상','Our team’s WALL·E in motion'],
   ['wall-real','완성 후 야외에서 촬영한 모습','Completed robot outdoors']
  ]
 },
 {
  id:'tendon',title:'InMoov Hand',year:'2025',ko:'서보모터와 힘줄로 움직이는 다섯 손가락',en:'A five-finger hand driven by servo tendons',
  repo:'BGH_ROBOT-HAND_inmoov',cover:'./models/inmoov.webp',photo:'inmoov-photo',log:'https://blog.naver.com/zmmm777/224043492200',
  description:[
   'InMoov Hand i2의 구조를 바탕으로 손바닥과 풀리, 덮개를 다시 설계해 서보모터 다섯 개를 손 안에 배치했습니다. 모터가 낚싯줄을 당기면 손가락이 굽고 스프링이 다시 펴 줍니다. Arduino로 각 손가락을 제어해 숫자 동작을 구현했습니다.',
   'I redesigned the palm, pulleys and cover of the InMoov Hand i2 to fit five servos inside the hand. Each servo pulls a fishing-line tendon to curl one finger, and a spring opens it again. I programmed the fingers individually with an Arduino to form number gestures.'
  ],
  tech:['Arduino','PWM','CAD','3D printing'],
  credits:[['Gaël Langevin · InMoov Hand i2','https://inmoov.fr/hand-i2/']],
  media:[['inmoov-photo','손바닥에 배치한 서보모터와 손목 기어','Five palm servos and the wrist gears']]
 }
];
export const poster=(m:string)=>m.startsWith('./')?m:'./work/'+m.replace('.mp4','')+'.webp';
export const cover=(p:Project)=>p.cover;
