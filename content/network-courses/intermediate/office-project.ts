import type { Lesson } from "../types";

export const officeProject: Lesson = {
  id: "office-project",
  title: "Yakuniy loyiha: kichik ofis tarmog'i",
  summary: "Bosqich yakuni: VLAN, trunk, marshrutlash, DHCP, NAT, ACL va SSH'ni bitta ishlaydigan tarmoqqa yig'asiz.",
  estimatedMinutes: 120,
  goals: [
    "Talablardan manzillash rejasini tuzasiz",
    "Ofis tarmog'ini noldan to'liq qurasiz va sozlaysiz",
    "Ishlashini tizimli tekshirib, hujjatlashtirasiz",
  ],
  requires: "Cisco Packet Tracer; 2-bosqichning barcha darslari",
  recap: [
    "Avval reja (VLAN, subnet, gateway jadvali), keyin sozlash.",
    "Tartib: VLAN → trunk → gateway'lar → DHCP → NAT → ACL → SSH va saqlash.",
    "Har bosqichdan keyin tekshiring va natijani hujjatlashtiring.",
  ],
  steps: [
    {
      type: "learn",
      title: "Buyurtma",
      body: "Kichik kompaniya sizga murojaat qildi. Ularda savdo bo'limi, kadrlar bo'limi va mehmonlar uchun Wi-Fi bor. Bitta router provayderga ulangan.",
      points: [
        "Uch bo'lim alohida tarmoqda: SALES (VLAN 10), HR (VLAN 20), GUEST (VLAN 30).",
        "Hamma DHCP orqali manzil oladi va internetga chiqadi.",
        "Mehmonlar ichki bo'limlarni ko'rmasligi kerak.",
        "Router'ga faqat SSH orqali kirish mumkin.",
      ],
    },
    {
      type: "learn",
      title: "Topologiya",
      body: "Bitta router (R1), bitta switch (SW1) va internet (ISP).",
      visual: {
        kind: "flow",
        title: "Kichik ofis: R1, SW1, uchta VLAN va provayder",
        nodes: [
          { id: "net", label: "Internet (ISP)", device: "cloud", at: [0, 0] },
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "sw", label: "SW1", device: "switch", at: [2, 0] },
          { id: "a", label: "SALES", device: "pc", at: [1, 1] },
          { id: "b", label: "HR", device: "pc", at: [2, 1] },
          { id: "c", label: "GUEST", device: "laptop", at: [3, 1] },
        ],
        links: [
          { a: "net", b: "r1", medium: "fiber" },
          { a: "r1", b: "sw", medium: "trunk" },
          { a: "sw", b: "a" },
          { a: "sw", b: "b" },
          { a: "sw", b: "c" },
        ],
        zones: [
          { label: "VLAN 10", tone: "cyan", from: [1, 1], to: [1, 1] },
          { label: "VLAN 20", tone: "green", from: [2, 1], to: [2, 1] },
          { label: "VLAN 30", tone: "amber", from: [3, 1], to: [3, 1] },
        ],
        frames: [
          {
            caption: "SALES kompyuteri yoqildi va R1 dagi DHCP'dan manzil oladi (trunk orqali, VLAN 10 tegi bilan).",
            packets: [
              { path: ["a", "sw", "r1"], label: "DHCP", tone: "amber" },
              { path: ["r1", "sw", "a"], label: "Manzil", tone: "green", then: true },
            ],
          },
          {
            caption: "Internetga chiqishda R1 NAT (PAT) qiladi.",
            packets: [{ path: ["a", "sw", "r1", "net"], label: "Internet" }],
          },
          {
            caption: "Mehmon HR tarmog'iga kira olmaydi — R1 dagi ACL to'xtatadi. Internet esa unga ochiq.",
            packets: [
              { path: ["c", "sw", "r1"], label: "→ HR", tone: "red", drop: true },
              { path: ["c", "sw", "r1", "net"], label: "Internet", tone: "green", then: true },
            ],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Manzillash rejasi",
      body: "Provayder sizga ichki tarmoq uchun 192.168.0.0/24 ni ajratdi. Uni to'rtta /26 ga bo'lamiz: har birida 62 ta host — bo'limlar uchun yetarli.",
      terminal: [
        "VLAN 10 SALES  192.168.0.0/26     gateway 192.168.0.1",
        "VLAN 20 HR     192.168.0.64/26    gateway ?",
        "VLAN 30 GUEST  192.168.0.128/26   gateway ?",
        "Zaxira         192.168.0.192/26",
      ],
    },
    {
      type: "input",
      question: "VLAN 20 (192.168.0.64/26) ning gateway'i — subnetdagi birinchi host manzili. Yozing.",
      answers: ["192.168.0.65"],
      hint: "Tarmoq manzili .64, birinchi host undan keyingisi.",
      explanation: "192.168.0.64 — tarmoq manzili, 192.168.0.65 — birinchi host va gateway.",
      placeholder: "Manzil",
    },
    {
      type: "input",
      question: "VLAN 30 (192.168.0.128/26) ning broadcast manzilini yozing.",
      answers: ["192.168.0.191"],
      hint: "/26 bloki 64 ta manzil: 128 dan 191 gacha.",
      explanation: "128 + 64 − 1 = 191. Broadcast — 192.168.0.191, gateway esa 192.168.0.129.",
      placeholder: "Manzil",
    },
    {
      type: "order",
      title: "Sozlash tartibi",
      prompt: "Ishni qaysi tartibda bajarish kerakligini bosing.",
      items: [
        "VLAN'lar va access portlar",
        "SW1–R1 trunk",
        "R1 subinterfeyslari (gateway'lar)",
        "DHCP pool'lar",
        "NAT/PAT va default marshrut",
        "Mehmonlar uchun ACL",
        "SSH va konfiguratsiyani saqlash",
      ],
    },
    {
      type: "lab",
      title: "1-bosqich: switch",
      tasks: [
        "Packet Tracer'da 2911 router, 2960 switch va har bo'lim uchun bittadan PC qo'ying.",
        "SW1 da VLAN 10 SALES, 20 HR, 30 GUEST'ni yarating.",
        "Fa0/1 → VLAN 10, Fa0/2 → VLAN 20, Fa0/3 → VLAN 30 (access).",
        "Gi0/1 (R1 ga) — trunk, faqat 10, 20, 30 ga ruxsat.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "vlan 10", note: "So'ng name SALES. 20 HR va 30 GUEST uchun takrorlang." },
          { command: "interface fastEthernet0/1", note: "So'ng switchport mode access va switchport access vlan 10. Fa0/2 va Fa0/3 uchun mos VLAN bilan." },
          { command: "interface gigabitEthernet0/1", note: "R1 ga qaragan port." },
          { command: "switchport mode trunk", note: "Trunk rejimi." },
          { command: "switchport trunk allowed vlan 10,20,30", note: "Faqat kerakli VLAN'lar." },
          { command: "show vlan brief", note: "Portlar to'g'ri VLAN'dami?" },
        ],
      },
      expected: "show vlan brief da Fa0/1–3 mos VLAN'larda, show interfaces trunk da Gi0/1 trunking holatida.",
    },
    {
      type: "lab",
      title: "2-bosqich: gateway'lar va DHCP",
      tasks: [
        "R1 Gi0/0 ni yoqing va 0.10, 0.20, 0.30 subinterfeyslarini yarating.",
        "Har biriga encapsulation dot1Q va gateway IP bering (.1, .65, .129; maska 255.255.255.192).",
        "Har VLAN uchun DHCP pool: birinchi 10 ta manzil istisno, default-router va dns-server 8.8.8.8.",
        "PC'larni DHCP'ga o'tkazing va manzil olganini tekshiring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "interface gigabitEthernet0/0.20", note: "HR uchun subinterfeys (10 va 30 uchun ham)." },
          { command: "encapsulation dot1Q 20", note: "VLAN tegi — IP'dan oldin." },
          { command: "ip address 192.168.0.65 255.255.255.192", note: "HR gateway'i." },
          { command: "ip dhcp excluded-address 192.168.0.65 192.168.0.74", note: "HR uchun istisno (boshqa VLAN'lar uchun ham)." },
          { command: "ip dhcp pool HR", note: "So'ng network 192.168.0.64 255.255.255.192, default-router 192.168.0.65, dns-server 8.8.8.8." },
          { command: "show ip dhcp binding", note: "Uchala PC ro'yxatda bo'lishi kerak.", ifFails: "VLAN, trunk va subinterfeys tegini tekshiring; PC 169.254.x.x olsa — DHCP yetib bormayapti." },
        ],
      },
      expected: "Har PC o'z VLAN subnetidan manzil oladi va boshqa VLAN'lar gateway'iga ping qiladi.",
    },
    {
      type: "lab",
      title: "3-bosqich: internet va mehmonlar filtri",
      tasks: [
        "R1 Gi0/1 = 203.0.113.2/30 (ISP router 203.0.113.1). Default marshrut qo'shing.",
        "PAT: butun 192.168.0.0/24 ni Gi0/1 manziliga overload bilan tarjima qiling.",
        "Mehmonlar uchun ACL: ichki bo'limlarga (192.168.0.0/25) kirish taqiq, qolgani ruxsat.",
        "ACL'ni Gi0/0.30 ga in yo'nalishda qo'llang.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "ip route 0.0.0.0 0.0.0.0 203.0.113.1", note: "Internetga default yo'l." },
          { command: "access-list 1 permit 192.168.0.0 0.0.0.255", note: "Tarjima qilinadigan manzillar." },
          { command: "ip nat inside source list 1 interface gigabitEthernet0/1 overload", note: "PAT. Subinterfeyslarda ip nat inside, Gi0/1 da ip nat outside qo'yishni unutmang." },
          { command: "ip access-list extended GUEST-IN", note: "Mehmonlar filtri." },
          { command: "deny ip 192.168.0.128 0.0.0.63 192.168.0.0 0.0.0.127", note: "GUEST'dan SALES va HR ga (192.168.0.0/25) taqiq." },
          { command: "permit ip any any", note: "Qolgan trafik (internet) ruxsat." },
          { command: "ip access-group GUEST-IN in", note: "Gi0/0.30 subinterfeysida." },
        ],
      },
      expected: "Hamma bo'lim internetdagi serverga ping qiladi. GUEST PC SALES va HR kompyuterlariga ping qila olmaydi.",
    },
    {
      type: "lab",
      title: "4-bosqich: himoya va saqlash",
      tasks: [
        "R1 va SW1 ga hostname, enable secret va konsol parolini bering.",
        "R1 da SSH'ni sozlang (domen nomi, RSA kalit, admin foydalanuvchi, VTY'da faqat SSH).",
        "SALES PC'dan R1 ga SSH bilan kiring.",
        "Ikkala qurilmada konfiguratsiyani saqlang.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "ssh -l admin 192.168.0.1", note: "SALES PC Command Prompt'idan R1 ga SSH bilan kirish." },
          { command: "copy running-config startup-config", note: "R1 va SW1 da saqlash." },
        ],
      },
      expected: "SSH orqali admin bilan kirish ishlaydi, Telnet rad etiladi. Qayta yonganda sozlamalar saqlanib qoladi.",
    },
    {
      type: "quiz",
      question: "GUEST PC 169.254.x.x manzil oldi, SALES va HR esa yaxshi ishlayapti. Eng ehtimoliy sabab?",
      options: [
        "VLAN 30 uchun DHCP pool, subinterfeys yoki trunk'dagi ruxsat sozlanmagan",
        "ISP ishlamayapti",
        "SSH yoqilmagan",
        "OSPF sozlanmagan",
      ],
      answerIndex: 0,
      explanation: "Muammo faqat bitta VLAN'da. Shu VLAN zanjirini tekshiring: access port → trunk allowed → Gi0/0.30 → DHCP pool.",
    },
    {
      type: "quiz",
      question: "GUEST PC internetga chiqadi, lekin HR kompyuteriga ham ping qila oladi. Nima noto'g'ri bo'lishi mumkin?",
      options: [
        "ACL interfeysga qo'llanmagan yoki yo'nalishi noto'g'ri",
        "DHCP pool yo'q",
        "NAT ishlamayapti",
        "Trunk o'chiq",
      ],
      answerIndex: 0,
      explanation: "ACL yozilgan bo'lsa ham ip access-group bilan to'g'ri subinterfeysga (Gi0/0.30, in) qo'llanmasa, hech narsa filtrlanmaydi.",
    },
    {
      type: "practice",
      title: "Hujjatlashtirish — ish beruvchi ko'radigan natija",
      instructions: [
        "Topologiya sxemasini chizing: qurilma nomlari, port raqamlari, VLAN'lar.",
        "Manzillash jadvalini tuzing: VLAN, subnet, gateway, DHCP diapazoni.",
        "Har qurilma uchun show running-config'ni saqlab qo'ying va har bo'limning tekshiruv natijasini (ping, show buyruqlari) yozing.",
        "Bu loyihani portfolio'ngizga qo'shing — intervyuda aynan shuni so'rashadi.",
      ],
    },
  ],
};
