import type { Lesson } from "../types";

export const vlanBasics: Lesson = {
  id: "vlan-basics",
  title: "VLAN asoslari",
  summary: "Bitta switch'ni bir nechta mantiqiy tarmoqqa bo'lish. VLAN yaratib, portlarni biriktirasiz.",
  estimatedMinutes: 55,
  goals: [
    "VLAN nima uchun kerakligini tushuntirib bera olasiz",
    "VLAN yaratib, access portlarni biriktirasiz",
    "show vlan brief natijasini o'qiysiz",
  ],
  requires: "Cisco Packet Tracer",
  recap: [
    "VLAN — alohida broadcast domain; odatda har VLAN'ga alohida subnet beriladi.",
    "Access port faqat bitta VLAN'ga tegishli: switchport mode access + switchport access vlan N.",
    "Barcha portlar boshida VLAN 1 da; foydalanuvchilar uchun VLAN 1 ishlatilmaydi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Muammo: hamma bitta tarmoqda",
      body: "Ofisda buxgalteriya, savdo bo'limi va mehmonlar bitta switch'ga ulangan. Ular bitta broadcast domain'da: har bir broadcast hammaga yetadi, mehmon esa buxgalteriya kompyuterini ko'ra oladi.",
      visual: {
        kind: "flow",
        title: "VLAN'siz ofis: mehmon hamma narsani ko'radi",
        nodes: [
          { id: "sw", label: "SW1", device: "switch", at: [1, 0] },
          { id: "acc", label: "Buxgalteriya", device: "pc", at: [0, 1] },
          { id: "sales", label: "Savdo", device: "pc", at: [1, 1] },
          { id: "guest", label: "Mehmon", device: "laptop", at: [2, 1] },
        ],
        links: [
          { a: "sw", b: "acc" },
          { a: "sw", b: "sales" },
          { a: "sw", b: "guest" },
        ],
        frames: [
          {
            caption: "Mehmon noutbuki broadcast yubordi — u buxgalteriya va savdoga ham yetadi. Qurilmalar qancha ko'p bo'lsa, bunday «shovqin» shuncha ko'p.",
            packets: [
              { path: ["guest", "sw", "acc"], label: "Broadcast", tone: "amber" },
              { path: ["guest", "sw", "sales"], label: "Broadcast", tone: "amber" },
            ],
          },
          {
            caption: "Yomoni: mehmon buxgalteriya kompyuteriga to'g'ridan-to'g'ri murojaat qila oladi — ular bitta tarmoqda.",
            packets: [{ path: ["guest", "sw", "acc"], label: "Fayllarga kirish", tone: "red" }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Yechim: VLAN",
      body: "VLAN bitta fizik switch'ni bir nechta mantiqiy tarmoqqa bo'ladi. Har VLAN — alohida broadcast domain. Turli VLAN'dagi qurilmalar router'siz bir-birini ko'rmaydi.",
      visual: {
        kind: "flow",
        title: "Bitta switch, ikki VLAN: broadcast faqat o'z VLAN'ida qoladi",
        nodes: [
          { id: "sw", label: "SW1", device: "switch", at: [1.5, 0] },
          { id: "a", label: "PC1", device: "pc", at: [0, 1], sub: "Fa0/1" },
          { id: "b", label: "PC2", device: "pc", at: [1, 1], sub: "Fa0/2" },
          { id: "c", label: "PC3", device: "pc", at: [2, 1], sub: "Fa0/3" },
          { id: "d", label: "PC4", device: "pc", at: [3, 1], sub: "Fa0/4" },
        ],
        links: [
          { a: "sw", b: "a" },
          { a: "sw", b: "b" },
          { a: "sw", b: "c" },
          { a: "sw", b: "d" },
        ],
        zones: [
          { label: "VLAN 10", tone: "cyan", from: [0, 1], to: [1, 1] },
          { label: "VLAN 20", tone: "amber", from: [2, 1], to: [3, 1] },
        ],
        frames: [
          {
            caption: "Switch portlari VLAN'larga bo'lingan: Fa0/1–2 — VLAN 10, Fa0/3–4 — VLAN 20.",
            focus: ["sw"],
            table: { title: "show vlan brief", rows: ["10  VLAN0010  Fa0/1, Fa0/2", "20  VLAN0020  Fa0/3, Fa0/4"] },
          },
          {
            caption: "PC1 broadcast yubordi: u faqat PC2 ga yetadi. PC3 va PC4 uni ko'rmaydi.",
            packets: [{ path: ["a", "sw", "b"], label: "Broadcast", tone: "amber" }],
            table: { title: "show vlan brief", rows: ["10  VLAN0010  Fa0/1, Fa0/2", "20  VLAN0020  Fa0/3, Fa0/4"] },
          },
          {
            caption: "PC3 PC1 ga yozmoqchi — switch kadrni boshqa VLAN'ga o'tkazmaydi. Bunga router kerak (keyingi darslar).",
            packets: [{ path: ["c", "sw"], label: "→ PC1", drop: true }],
            table: { title: "show vlan brief", rows: ["10  VLAN0010  Fa0/1, Fa0/2", "20  VLAN0020  Fa0/3, Fa0/4"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "PC1 (VLAN 10) va PC3 (VLAN 20) bitta switch'ga ulangan. Router bo'lmasa, ular bir-biriga ping qila oladimi?",
      options: ["Ha, bitta switch'da bo'lgani uchun", "Yo'q, ular turli broadcast domain'da", "Faqat broadcast orqali", "Faqat IPv6 bilan"],
      answerIndex: 1,
      explanation: "VLAN'lar bir-biridan ajratilgan. Ular o'rtasida aloqa uchun 3-qatlam qurilmasi (router yoki L3 switch) kerak — buni 4-darsda qilasiz.",
    },
    {
      type: "learn",
      title: "VLAN raqamlari",
      body: "VLAN ID — 1 dan 4094 gacha son.",
      points: [
        "VLAN 1 — standart: boshida barcha portlar shu yerda. Xavfsizlik uchun foydalanuvchilarga ishlatilmaydi.",
        "1–1005 — oddiy diapazon, 1006–4094 — kengaytirilgan.",
        "Amaliyot: har VLAN'ga alohida subnet, masalan VLAN 10 → 192.168.10.0/24.",
      ],
    },
    {
      type: "input",
      question: "Yangi switch'da barcha portlar qaysi VLAN'da bo'ladi? Raqamini yozing.",
      answers: ["1"],
      hint: "Bu standart VLAN, uni o'chirib bo'lmaydi.",
      explanation: "Barcha portlar boshida VLAN 1 da. Shuning uchun portlarni kerakli VLAN'ga o'zingiz biriktirasiz.",
      placeholder: "Raqam",
    },
    {
      type: "learn",
      title: "Access port",
      body: "Kompyuter, printer kabi oxirgi qurilma ulanadigan port access port deyiladi. U faqat bitta VLAN'ga tegishli. Uni ikki buyruq bilan sozlaysiz: avval rejimni, keyin VLAN'ni.",
      terminal: ["SW1(config)# interface fastEthernet0/1", "SW1(config-if)# switchport mode access", "SW1(config-if)# switchport access vlan 10"],
    },
    {
      type: "order",
      title: "Portni VLAN'ga biriktirish tartibi",
      prompt: "Qadamlarni bajarish tartibida bosing.",
      items: [
        "VLAN'ni yaratish (vlan 10)",
        "Interfeysga kirish (interface ...)",
        "Access rejimini yoqish",
        "Portni VLAN'ga biriktirish",
        "Tekshirish (show vlan brief)",
      ],
    },
    {
      type: "cli",
      title: "VLAN yarating va portlarni biriktiring",
      scenario: "SW1 da savdo bo'limi uchun VLAN 10 (SALES) va kadrlar bo'limi uchun VLAN 20 (HR) yarating. Fa0/1 — savdo, Fa0/2 — kadrlar kompyuteri.",
      lines: [
        { prompt: "SW1>", task: "Imtiyozli rejimga o'ting.", accept: ["enable"], explain: "SW1# rejimi." },
        { prompt: "SW1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "VLAN 10 ni yarating.", accept: ["vlan 10"], explain: "VLAN 10 yaratildi; (config-vlan)# rejimiga o'tdingiz." },
        { prompt: "SW1(config-vlan)#", task: "Unga SALES nomini bering.", accept: ["name SALES"], explain: "Nom show vlan brief'da ko'rinadi va ishni osonlashtiradi." },
        { prompt: "SW1(config-vlan)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "VLAN 20 ni yarating.", accept: ["vlan 20"], explain: "VLAN 20 yaratildi." },
        { prompt: "SW1(config-vlan)#", task: "Unga HR nomini bering.", accept: ["name HR"], explain: "Nom berildi." },
        { prompt: "SW1(config-vlan)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "FastEthernet0/1 interfeysiga kiring.", accept: ["interface fastEthernet0/1"], explain: "(config-if)# — shu port sozlanadi." },
        { prompt: "SW1(config-if)#", task: "Portni access rejimiga o'tkazing.", accept: ["switchport mode access"], explain: "Port endi trunk bo'lib qolmaydi, faqat bitta VLAN'ni tashiydi." },
        { prompt: "SW1(config-if)#", task: "Portni VLAN 10 ga biriktiring.", accept: ["switchport access vlan 10"], explain: "Fa0/1 endi SALES tarmog'ida." },
        { prompt: "SW1(config-if)#", task: "FastEthernet0/2 interfeysiga o'ting.", accept: ["interface fastEthernet0/2"], explain: "Global rejimga chiqmasdan ham boshqa interfeysga o'tish mumkin." },
        { prompt: "SW1(config-if)#", task: "Portni access rejimiga o'tkazing.", accept: ["switchport mode access"], explain: "Access rejimi yoqildi." },
        { prompt: "SW1(config-if)#", task: "Portni VLAN 20 ga biriktiring.", accept: ["switchport access vlan 20"], explain: "Fa0/2 endi HR tarmog'ida." },
        { prompt: "SW1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "SW1#." },
        {
          prompt: "SW1#",
          task: "VLAN'lar va ularning portlarini ko'ring.",
          accept: ["show vlan brief"],
          explain: "Har VLAN qatorida unga tegishli portlar ko'rinadi.",
          output: [
            "VLAN Name             Status    Ports",
            "---- ---------------- --------- ------------------------",
            "1    default          active    Fa0/3, Fa0/4, Fa0/5, ...",
            "10   SALES            active    Fa0/1",
            "20   HR               active    Fa0/2",
          ],
        },
      ],
    },
    {
      type: "learn",
      title: "Ko'p portni bir martada",
      body: "24 ta portni birma-bir sozlash uzoq. interface range bilan bir nechta portni birdan sozlaysiz.",
      terminal: ["SW1(config)# interface range fastEthernet0/1 - 10", "SW1(config-if-range)# switchport mode access", "SW1(config-if-range)# switchport access vlan 10"],
    },
    {
      type: "quiz",
      question: "Qaysi buyruq VLAN'lar ro'yxatini va ularga tegishli portlarni ko'rsatadi?",
      options: ["show ip route", "show vlan brief", "show interfaces trunk", "show mac address-table"],
      answerIndex: 1,
      explanation: "show vlan brief — VLAN ID, nomi, holati va access portlari jadvali.",
    },
    {
      type: "learn",
      title: "Voice VLAN: telefon va kompyuter bitta portda",
      body: "Ofislarda kompyuter ko'pincha IP telefon orqali switch'ga ulanadi. Telefon trafigi alohida VLAN'da (sifat va xavfsizlik uchun), kompyuter trafigi esa oddiy access VLAN'da yuradi — bitta port orqali.",
      terminal: [
        "SW1(config)# interface fastEthernet0/6",
        "SW1(config-if)# switchport mode access",
        "SW1(config-if)# switchport access vlan 10",
        "SW1(config-if)# switchport voice vlan 150",
      ],
      visual: {
        kind: "flow",
        title: "Kompyuter IP telefon orqali ulangan: ma'lumot va ovoz turli VLAN'larda",
        nodes: [
          { id: "pc", label: "Kompyuter", device: "pc", at: [0, 0] },
          { id: "tel", label: "IP telefon", device: "ipphone", at: [1, 0] },
          { id: "sw", label: "SW1 · Fa0/6", device: "switch", at: [2, 0] },
        ],
        links: [
          { a: "pc", b: "tel" },
          { a: "tel", b: "sw" },
        ],
        frames: [
          {
            caption: "Kompyuter kadri telefon ichidagi kichik switch orqali tegsiz o'tadi va access VLAN 10 ga tushadi.",
            packets: [{ path: ["pc", "tel", "sw"], label: "Ma'lumot · VLAN 10" }],
          },
          {
            caption: "Telefon ovoz kadrini 802.1Q tegi bilan belgilaydi: voice VLAN 150. Switch uni alohida va ustuvor yo'l bilan uzatadi.",
            packets: [{ path: ["tel", "sw"], label: "Ovoz · VLAN 150", tone: "violet" }],
          },
          {
            caption: "Ikkalasi bir vaqtda, bitta kabel va bitta port orqali — lekin turli VLAN'larda.",
            packets: [
              { path: ["pc", "tel", "sw"], label: "VLAN 10" },
              { path: ["tel", "sw"], label: "VLAN 150", tone: "violet" },
            ],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Fa0/6 ga IP telefon, uning orqasiga kompyuter ulangan. Kompyuter VLAN 10 da, telefon VLAN 150 da bo'lishi uchun nima yetishmaydi: switchport access vlan 10 berilgan.",
      options: ["switchport mode trunk", "switchport voice vlan 150", "vlan 150 name PC", "switchport access vlan 150"],
      answerIndex: 1,
      explanation: "Voice VLAN telefonga o'z VLAN'ini (CDP/LLDP orqali) bildiradi; kompyuter access VLAN 10 da qoladi.",
    },
    {
      type: "learn",
      title: "Port sozlamasini tekshirish",
      body: "Bitta port haqida to'liq ma'lumot kerak bo'lsa, show vlan brief yetmaydi.",
      terminal: [
        "SW1# show interfaces fastEthernet0/6 switchport",
        "Administrative Mode: static access",
        "Operational Mode: static access",
        "Access Mode VLAN: 10 (SALES)",
        "Voice VLAN: 150 (VOICE)",
      ],
    },
    {
      type: "type",
      title: "Qo'l xotirasi: VLAN jadvali",
      prompt: "VLAN jadvalini ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "show vlan brief", os: "To'liq" },
        { command: "sh vlan br", os: "Qisqa" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "Packet Tracer: ikki VLAN",
      tasks: [
        "1 ta 2960 switch va 4 ta PC qo'ying, PC'larni Fa0/1–Fa0/4 portlariga ulang.",
        "PC1 = 192.168.10.11, PC2 = 192.168.10.12 (VLAN 10); PC3 = 192.168.20.11, PC4 = 192.168.20.12 (VLAN 20). Maska hammasida 255.255.255.0.",
        "Switch'da VLAN 10 va 20 ni yarating, portlarni biriktiring.",
        "PC1 dan PC2 ga va PC1 dan PC3 ga ping qiling.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "vlan 10", note: "VLAN 10 ni yaratadi (name SALES bilan nom bering). VLAN 20 uchun ham takrorlang." },
          { command: "interface range fastEthernet0/1 - 2", note: "PC1 va PC2 portlarini birga tanlaydi." },
          { command: "switchport mode access", note: "Portlarni access rejimiga o'tkazadi." },
          { command: "switchport access vlan 10", note: "Ikkala portni VLAN 10 ga biriktiradi. Fa0/3–4 uchun VLAN 20 bilan takrorlang." },
          { command: "show vlan brief", note: "Portlar to'g'ri VLAN'da turganini tekshiradi." },
        ],
      },
      expected: "PC1 → PC2 ping ishlaydi (bitta VLAN). PC1 → PC3 ping ishlamaydi: turli VLAN va subnet, router yo'q.",
    },
    {
      type: "practice",
      title: "Ofis rejasini chizing",
      instructions: [
        "O'zingiz ishlayotgan yoki tanish ofisni o'ylang: qanday bo'limlar bor?",
        "Har bo'limga VLAN raqami, nomi va subnet bering (masalan, 10 SALES 192.168.10.0/24).",
        "Mehmonlar uchun alohida VLAN qo'shishni unutmang.",
      ],
    },
  ],
};
