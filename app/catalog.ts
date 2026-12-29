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
  id:"so",
  title:"SO-101 × AmazingHand",
  year:"2026",
  ko:"5축 로봇팔과 8축 로봇 손의 통합 제어",
  en:"Controlling a five-axis arm and an eight-axis hand together",
  repo:"BGH_AmazingHand-Enhanced-Build",
  cover:"./models/so.webp",
  photo:"so-photo",
  description:[
   "직접 출력해 조립한 SO-101 로봇팔에 손가락이 네 개인 AmazingHand 왼손을 달았습니다. ROS 2로 팔과 손을 함께 조작해 이어폰을 집어 옮겼습니다. MuJoCo에서는 한 변이 36 mm인 정육면체를 52 mm 들어 올려 91 mm 옮기는 동작을 확인했습니다.",
   "I 3D-printed and assembled the SO-101 arm and a four-fingered left AmazingHand. I manually controlled both in ROS 2 to pick up and move an earbud. In MuJoCo, I tested a pick-and-place motion with a 36 mm cube, lifting it 52 mm and moving it 91 mm."
  ],
  tech:["ROS 2 Jazzy", "MuJoCo", "Python", "STS3215", "3D printing"],
  credits:[
   ["TheRobotStudio · SO-101", "https://github.com/TheRobotStudio/SO-ARM100"],
   ["Pollen Robotics · AmazingHand", "https://github.com/pollen-robotics/AmazingHand"],
   ["Seeed Studio · SO-ARM × AmazingHand", "https://wiki.seeedstudio.com/soarm_amazinghand_teleop/"],
   ["Juxi Technology · Pick dataset", "https://huggingface.co/datasets/Juxi-Technology/soarm_amazing_hand_pick"]
  ],
  media:[
   ["so-photo", "SO-101에 장착한 AmazingHand", "The assembled SO-101 and left AmazingHand"],
   ["sim.mp4", "MuJoCo에서 블록 집어 옮기기", "Pick and place in MuJoCo"],
   ["amazing", "손가락이 네 개인 왼손", "The four-fingered left hand"],
   ["fingers", "AmazingHand의 링크와 손목 구조", "AmazingHand linkage and wrist assembly"],
   ["grasp", "무선 이어폰 집기", "Picking up an earbud"]
  ]
 },
 {
  id:"bmo",
  title:"BMO",
  year:"2026",
  ko:"목소리와 표정으로 대화하는 탁상 로봇",
  en:"A desktop robot that talks and changes expression",
  repo:"BGH_BMO",
  cover:"./models/bmo.webp",
  photo:"bmo-photo",
  description:[
   "7인치 화면이 들어가도록 몸체를 다시 설계하고, 전면 버튼 위치에 맞춰 RP2040 입력 보드를 만들었습니다. Raspberry Pi 5에서 음성에 맞춰 입 모양과 자막이 바뀌도록 했습니다. BMO가 말을 듣고 있는지, 생각 중인지는 여섯 가지 표정과 눈동자 움직임으로 알 수 있습니다.",
   "I redesigned the body to fit a 7-inch screen and built an RP2040 board for the front buttons. A Raspberry Pi 5 keeps the mouth movements and captions in sync with speech. Six facial expressions and small eye movements show when BMO is listening or thinking."
  ],
  tech:["Raspberry Pi 5", "RP2040", "KiCad", "Python", "HRI"],
  credits:[
   ["brenpoly · Be More Agent", "https://github.com/brenpoly/be-more-agent"]
  ],
  media:[
   ["bmo-photo", "7인치 화면과 전면 버튼, 발 받침대를 조립한 모습", "BMO with its 7-inch display, front buttons and feet"],
   ["bmo.mp4", "버튼 입력과 화면 반응 테스트", "Button and display test"],
   ["pcb", "전면 버튼용 제어 보드", "Custom button board"],
   ["fit", "전면 패널 안쪽의 부품 배치", "Front panel layout"]
  ]
 },
 {
  id:"r3",
  title:"Quadruped R3",
  year:"2026",
  ko:"17자유도 사족보행 로봇",
  en:"A 17-DoF quadruped robot",
  repo:"quadruped_robot_bgh",
  cover:"./work/robot.webp",
  photo:"r3-photo",
  description:[
   "다리에 총 12축, 머리와 귀, 꼬리에 5축을 배치했습니다. 시제품으로 다리 움직임과 자세 제어를 시험한 뒤, 서보 배선을 줄이려고 전용 제어 보드와 분배 보드 두 장을 설계했습니다. 앞쪽 보드는 10포트, 뒤쪽은 7포트입니다. 지금은 시뮬레이션에서 보행 제어를 연구하고 있습니다.",
   "My quadruped has 12 joints in its legs and five more in its head, ears and tail. After testing leg movement and posture control on the prototype, I designed a controller and two distribution boards to simplify the servo wiring. The front board has 10 ports and the rear has seven. I’m now studying gait control in simulation."
  ],
  tech:["KiCad", "Raspberry Pi 5", "ROS 2", "MuJoCo", "PPO"],
  credits:[
   ["Raspberry Pi · HAT / RP2350A", "https://github.com/GUNOBAE/quadruped_robot_bgh/blob/main/hardware/robot_hat/rev_b/docs/SOURCES.md"]
  ],
  media:[
   ["r3-photo", "사족보행 로봇 시제품과 전면 디스플레이", "Physical prototype and front display"],
   ["quad.mp4", "초기 시제품의 다리 움직임 테스트", "Testing leg movement on an early prototype"],
   ["layout", "제어 보드의 부품 배치", "Controller layout"],
   ["gerber", "제어 보드 배선", "Controller routing"]
  ]
 },
 {
  id:"fox",
  title:"Fox Robot",
  year:"2026",
  ko:"여우 로봇을 새긴 다색 3D 프린팅 명함",
  en:"A multicolor 3D-printed business card",
  cover:"./fox/front.svg",
  photo:"./fox/back.svg",
  description:[
   "86 × 50 mm 명함 앞면에 여우 로봇과 QR 코드를, 뒷면에 연락처를 넣었습니다. 0.2 mm와 0.4 mm 노즐로 여러 색을 출력할 때 가는 획이 끊기거나 색이 겹치지 않도록 글자 두께와 흰 바탕의 여백을 조정했습니다.",
   "My 86 × 50 mm business card has a robotic fox and a QR code on the front and my contact details on the back. I adjusted the lettering and the white space around it to keep thin strokes intact and colors separate when printing with 0.2 mm and 0.4 mm nozzles."
  ],
  tech:["CAD", "FDM", "Bambu Studio", "Multicolor printing"],
  credits:[],
  media:[
   ["./fox/front.svg", "앞면 · 여우 로봇과 QR 코드", "Front · robotic fox and QR code"],
   ["./fox/back.svg", "뒷면 · 연락처", "Back · contact details"]
  ]
 },
 {
  id:"wall",
  title:"WALL·E",
  year:"2025",
  ko:"스마트폰으로 조종하는 궤도형 로봇",
  en:"A smartphone-controlled tracked robot",
  repo:"WALL-E",
  cover:"./models/wall.webp",
  photo:"wall-photo",
  log:"https://blog.naver.com/zmmm777/224008998122",
  description:[
   "홍익대 팀원 네 명과 함께 chillibasket의 공개 설계를 바탕으로 WALL·E를 만들었습니다. 스마트폰으로 움직임을 제어할 수 있습니다. 저는 내부 기판 거치대를 설계하고 배터리 전압을 보여 주는 OLED, USB-C 충전 모듈, 후면 냉각팬을 장착했습니다.",
   "Four teammates at Hongik University and I built WALL·E using chillibasket’s open design. We could drive the robot and control its gestures from a phone. I designed the circuit board mount and helped install an OLED battery voltage display, a USB-C charging module and a rear cooling fan."
  ],
  tech:["Raspberry Pi", "Arduino", "Fusion", "OLED", "3D printing"],
  credits:[
   ["chillibasket · WALL-E Robot Replica (STL)", "https://www.thingiverse.com/thing:3703555"],
   ["chillibasket · 3D Printed WALL·E", "https://wired.chillibasket.com/3d-printed-wall-e/"],
   ["chillibasket · walle-replica", "https://github.com/chillibasket/walle-replica"],
   ["BGH Hongik · WALL·E Remix", "https://www.thingiverse.com/thing:7141470"]
  ],
  media:[
   ["wall-photo", "전면 커버를 연 모습과 내부 배선", "Front hatch open, showing the electronics"],
   ["wall.mp4", "팀에서 제작한 WALL·E 구동 영상", "Our team’s WALL·E in motion"],
   ["wall-real", "완성 후 야외에서 촬영한 모습", "Completed robot outdoors"]
  ]
 },
 {
  id:"tendon",
  title:"InMoov Hand",
  year:"2025",
  ko:"서보모터와 낚싯줄로 움직이는 로봇 손",
  en:"A five-fingered hand with fishing line for tendons",
  repo:"BGH_ROBOT-HAND_inmoov",
  cover:"./models/inmoov.webp",
  photo:"inmoov-photo",
  log:"https://blog.naver.com/zmmm777/224043492200",
  description:[
   "InMoov Hand i2의 손바닥과 풀리, 덮개를 다시 설계해 손 안에 서보모터 다섯 개를 넣었습니다. 모터가 낚싯줄을 당기면 손가락이 굽고, 줄을 풀면 스프링이 손가락을 펴 줍니다. Arduino로 손가락을 하나씩 제어해 숫자를 표현했습니다.",
   "I redesigned the palm, pulleys and cover of the InMoov Hand i2 to fit five servos inside the hand. Each servo pulls a length of fishing line to bend a finger. A spring straightens it when the line goes slack. I used an Arduino to control each finger and show numbers with the hand."
  ],
  tech:["Arduino", "PWM", "CAD", "3D printing"],
  credits:[
   ["Gaël Langevin · InMoov Hand i2", "https://inmoov.fr/hand-i2/"]
  ],
  media:[
   ["inmoov-photo", "손바닥에 배치한 서보모터와 손목 기어", "Five palm servos and the wrist gears"]
  ]
 }
];
export const poster=(m:string)=>m.startsWith('./')?m:'./work/'+m.replace('.mp4','')+'.webp';
export const cover=(p:Project)=>p.cover;

export const brief={
  so:['ROS 2로 팔과 손을 함께 수동 조작해 무선 이어폰을 집어 옮겼습니다.','I teleoperated the arm and hand in ROS 2 to pick up and move an earbud.',
      ['구동','Motion','로봇팔 5축 · 왼손 8축','5 arm axes · 8 hand axes'],['시뮬레이션','Simulation','MuJoCo에서 36 mm 정육면체 옮기기','36 mm cube transfer in MuJoCo']],
  bmo:['말소리에 맞춰 입 모양과 자막이 바뀌고, 여섯 가지 표정으로 반응합니다.','Six expressions, mouth movements and captions change in time with the robot’s voice.',
      ['화면','Display','7인치 · Raspberry Pi 5','7-inch display · Raspberry Pi 5'],['버튼','Buttons','직접 설계한 RP2040 입력 보드','Custom RP2040 input board']],
  r3:['다리의 움직임을 시험한 뒤 서보 배선을 줄이려고 제어 보드와 분배 보드를 설계했습니다.','After testing the legs, I designed the controller and distribution boards to simplify wiring.',
      ['구동','Motion','다리 12축 · 머리와 귀, 꼬리 5축','12 leg axes · 5 for head, ears and tail'],['배선','Wiring','앞쪽 10포트 · 뒤쪽 7포트','10 front ports · 7 rear ports']],
  fox:['얇은 글자도 끊기지 않도록 획의 굵기와 색 사이의 간격을 조정했습니다.','I tuned the stroke widths and spacing between colors to keep fine lettering legible.',
       ['크기','Size','86 × 50 mm','86 × 50 mm'],['출력','Printing','다색 FDM · 0.2 / 0.4 mm 노즐','Multicolor FDM · 0.2 / 0.4 mm nozzles']],
  wall:['홍익대 팀원 네 명과 함께 공개 설계를 바탕으로 만들었습니다. 저는 내부 기판 거치대를 설계했습니다.','Four teammates and I built the robot from an open design. I designed the internal board mount.',
        ['전원','Power','USB-C 충전 · OLED 전압 표시','USB-C charging · OLED voltage display'],['냉각','Cooling','본체 뒷면에 팬 장착','Rear-mounted fan']],
  tendon:['모터가 낚싯줄을 당기면 손가락이 굽고, 줄을 풀면 스프링이 손가락을 펴 줍니다.','Each servo pulls a fishing line to bend a finger. A spring straightens it when the line goes slack.',
        ['구동','Motion','손바닥 안에 서보모터 5개','Five servos inside the palm'],['제어','Control','Arduino로 손가락을 하나씩 제어','Individual finger control with Arduino']]
} as const;
