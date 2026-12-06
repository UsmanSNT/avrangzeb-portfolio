import type { Lesson } from "../types";

export const stp: Lesson = {
  id: "stp",
  title: "STP: halqalardan himoya",
  summary: "Zaxira kabellar halqa hosil qilganda nima bo'ladi va Spanning Tree uni qanday to'xtatadi.",
  estimatedMinutes: 60,
  goals: [
    "Kommutatsiya halqasi va broadcast bo'ronini tushuntirasiz",
    "Root bridge saylovi va port rollarini aniqlaysiz",
    "PortFast, BPDU Guard va root bridge'ni sozlaysiz",
  ],
  requires: "Cisco Packet Tracer",
  recap: [
    "Ethernet kadrida TTL yo'q: halqada broadcast cheksiz aylanadi.",
    "Root bridge — eng kichik Bridge ID (priority + MAC). Ortiqcha portlar bloklanadi.",
    "PortFast faqat oxirgi qurilma portlariga; BPDU Guard bilan birga.",
  ],
  steps: [
    {
      type: "learn",
      title: "Zaxira kabel — yaxshi niyat",
      body: "Bitta kabel uzilsa tarmoq to'xtamasligi uchun switch'lar ikki yo'l bilan ulanadi. Lekin bu halqa (loop) hosil qiladi.",
      visual: {
        kind: "flow",
        title: "Uchta switch halqa bo'lib ulangan: zaxira yo'l bor",
        nodes: [
          { id: "s1", label: "SW1", device: "switch", at: [1, 0] },
          { id: "s2", label: "SW2", device: "switch", at: [0, 1] },
          { id: "s3", label: "SW3", device: "switch", at: [2, 1] },
        ],
        links: [
          { a: "s1", b: "s2" },
          { a: "s1", b: "s3" },
          { a: "s2", b: "s3" },
        ],
        frames: [
          {
            caption: "Odatda SW2 dan SW1 ga trafik to'g'ridan-to'g'ri boradi.",
            packets: [{ path: ["s2", "s1"], label: "Trafik" }],
          },
          {
            caption: "SW1–SW2 kabeli uzildi — trafik SW3 orqali aylanib o'tadi. Zaxira yo'l shuning uchun kerak. Lekin uchburchak — bu halqa.",
            blocked: [["s1", "s2"]],
            packets: [{ path: ["s2", "s3", "s1"], label: "Trafik", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Halqada nima bo'ladi?",
      body: "IP paketda TTL bor, Ethernet kadrida esa yo'q. Halqaga tushgan broadcast to'xtamasdan aylanadi va har aylanishda ko'payadi.",
      points: [
        "Broadcast bo'roni — kanal to'lib, tarmoq qotadi.",
        "MAC jadval beqarorligi — bitta MAC turli portlarda ko'rinaveradi.",
        "Takroriy kadrlar — qurilma bir kadrni bir necha marta oladi.",
      ],
      visual: {
        kind: "flow",
        title: "STP'siz halqa: broadcast to'xtamasdan aylanadi va ko'payadi",
        nodes: [
          { id: "pc", label: "PC", device: "pc", at: [0, 0] },
          { id: "s1", label: "SW1", device: "switch", at: [1, 0] },
          { id: "s2", label: "SW2", device: "switch", at: [0.5, 1] },
          { id: "s3", label: "SW3", device: "switch", at: [1.5, 1] },
        ],
        links: [
          { a: "pc", b: "s1" },
          { a: "s1", b: "s2" },
          { a: "s1", b: "s3" },
          { a: "s2", b: "s3" },
        ],
        frames: [
          {
            caption: "PC bitta broadcast yubordi (masalan, ARP).",
            packets: [{ path: ["pc", "s1"], label: "1 nusxa", tone: "amber" }],
            table: { title: "Halqadagi nusxalar", rows: ["1"] },
          },
          {
            caption: "SW1 uni SW2 va SW3 ga tarqatadi.",
            packets: [
              { path: ["s1", "s2"], label: "nusxa", tone: "amber" },
              { path: ["s1", "s3"], label: "nusxa", tone: "amber" },
            ],
            table: { title: "Halqadagi nusxalar", rows: ["1 → 2"] },
          },
          {
            caption: "SW2 nusxani SW3 ga, SW3 esa SW2 ga yuboradi — keyin ular yana SW1 ga qaytadi. Ethernet kadrida TTL yo'q, hech kim ularni to'xtatmaydi.",
            packets: [
              { path: ["s2", "s3", "s1"], label: "nusxa", tone: "red" },
              { path: ["s3", "s2", "s1"], label: "nusxa", tone: "red" },
            ],
            table: { title: "Halqadagi nusxalar", rows: ["1 → 2 → 4"] },
          },
          {
            caption: "Har aylanishda nusxalar ko'payadi: bir necha soniyada kanal 100% band, switch'lar qotadi — broadcast bo'roni.",
            packets: [
              { path: ["s1", "s2", "s3", "s1"], label: "nusxa", tone: "red" },
              { path: ["s1", "s3", "s2", "s1"], label: "nusxa", tone: "red" },
              { path: ["s1", "pc"], label: "nusxa", tone: "red" },
            ],
            table: { title: "Halqadagi nusxalar", rows: ["1 → 2 → 4 → 8 → 16 → … kanal 100%"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Nega halqa Ethernet tarmog'i uchun shunchalik xavfli?",
      options: [
        "Kabellar qiziydi",
        "Ethernet kadrida TTL yo'q, broadcast cheksiz aylanadi",
        "Router'lar o'chadi",
        "IP manzillar tugaydi",
      ],
      answerIndex: 1,
      explanation: "TTL bo'lmagani uchun kadr hech qachon «o'lmaydi». STP aynan shu muammoni hal qiladi.",
    },
    {
      type: "learn",
      title: "STP g'oyasi",
      body: "Spanning Tree Protocol tarmoqni daraxtga aylantiradi: ortiqcha portlarni mantiqan bloklaydi. Faol yo'l uzilsa, bloklangan port avtomatik ochiladi. Switch'lar bir-biriga BPDU xabarlarini yuborib kelishadi.",
      visual: {
        kind: "flow",
        title: "STP bitta portni bloklab, halqani daraxtga aylantiradi",
        nodes: [
          { id: "pc", label: "PC", device: "pc", at: [0, 0] },
          { id: "s1", label: "SW1", device: "switch", at: [1, 0] },
          { id: "s2", label: "SW2", device: "switch", at: [0.5, 1] },
          { id: "s3", label: "SW3", device: "switch", at: [1.5, 1] },
        ],
        links: [
          { a: "pc", b: "s1" },
          { a: "s1", b: "s2" },
          { a: "s1", b: "s3" },
          { a: "s2", b: "s3" },
        ],
        frames: [
          {
            caption: "Switch'lar BPDU almashib kelishadi va SW2–SW3 kabelidagi bir portni mantiqan bloklashadi.",
            blocked: [["s2", "s3"]],
            packets: [
              { path: ["s1", "s2"], label: "BPDU", tone: "violet" },
              { path: ["s1", "s3"], label: "BPDU", tone: "violet" },
            ],
          },
          {
            caption: "Endi broadcast har switch'ga bir martadan yetadi va to'xtaydi — halqa yo'q.",
            blocked: [["s2", "s3"]],
            packets: [
              { path: ["pc", "s1", "s2"], label: "Broadcast", tone: "amber" },
              { path: ["pc", "s1", "s3"], label: "Broadcast", tone: "amber" },
            ],
          },
          {
            caption: "SW1–SW2 kabeli uzildi. STP buni sezadi va bloklangan portni ochadi: trafik SW3 orqali boradi.",
            blocked: [["s1", "s2"]],
            packets: [{ path: ["pc", "s1", "s3", "s2"], label: "Trafik", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Root bridge saylovi",
      body: "Avval daraxt markazi — root bridge tanlanadi. Eng kichik Bridge ID yutadi.",
      points: [
        "Bridge ID = priority + MAC manzil.",
        "Standart priority 32768. PVST+ da unga VLAN raqami qo'shiladi: VLAN 10 uchun 32778.",
        "Priority teng bo'lsa — eng kichik MAC yutadi.",
        "Priority faqat 4096 ga karrali qiymatlarda o'zgartiriladi.",
      ],
      visual: {
        kind: "flow",
        title: "Eng kichik Bridge ID root bridge bo'ladi",
        nodes: [
          { id: "s1", label: "SW1", device: "switch", at: [1, 0], sub: "MAC …1a" },
          { id: "s2", label: "SW2", device: "switch", at: [0, 1], sub: "MAC …0b" },
          { id: "s3", label: "SW3", device: "switch", at: [2, 1], sub: "MAC …2c" },
        ],
        links: [
          { a: "s1", b: "s2" },
          { a: "s1", b: "s3" },
          { a: "s2", b: "s3" },
        ],
        frames: [
          {
            caption: "Yoqilganda har switch o'zini root deb hisoblaydi va BPDU'larda Bridge ID'sini e'lon qiladi.",
            packets: [
              { path: ["s1", "s2"], label: "BPDU", tone: "violet" },
              { path: ["s2", "s3"], label: "BPDU", tone: "violet" },
              { path: ["s3", "s1"], label: "BPDU", tone: "violet" },
            ],
            table: { title: "Bridge ID = priority + MAC", rows: ["SW1: 32768 · 00:00:00:00:00:1a", "SW2: 32768 · 00:00:00:00:00:0b", "SW3: 32768 · 00:00:00:00:00:2c"] },
          },
          {
            caption: "Priority hammada teng. Eng kichik MAC — SW2: u root bo'ladi. Tasodifiy, eng eski switch root bo'lib qolishi mumkin!",
            focus: ["s2"],
            table: { title: "Bridge ID = priority + MAC", rows: ["SW1: 32768 · 00:00:00:00:00:1a", "SW2: 32768 · 00:00:00:00:00:0b ← root", "SW3: 32768 · 00:00:00:00:00:2c"] },
          },
          {
            caption: "Administrator SW1 priority'sini 4096 ga tushirdi. Endi root — SW1. Root'ni doim o'zingiz tanlang: yadro switch'ini.",
            focus: ["s1"],
            packets: [
              { path: ["s1", "s2"], label: "BPDU", tone: "green" },
              { path: ["s1", "s3"], label: "BPDU", tone: "green" },
            ],
            table: { title: "Bridge ID = priority + MAC", rows: ["SW1: 4096 · 00:00:00:00:00:1a ← root", "SW2: 32768 · 00:00:00:00:00:0b", "SW3: 32768 · 00:00:00:00:00:2c"] },
          },
        ],
      },
    },
    {
      type: "input",
      question: "PVST+ da VLAN 10 uchun standart bridge priority qancha bo'ladi? (32768 + VLAN ID)",
      answers: ["32778"],
      hint: "32768 + 10.",
      explanation: "32768 + 10 = 32778. show spanning-tree natijasida aynan shu son ko'rinadi.",
      placeholder: "Son",
    },
    {
      type: "quiz",
      question: "SW1: priority 32768, MAC 0000.0000.000A. SW2: priority 4096, MAC 0000.0000.00FF. SW3: priority 32768, MAC 0000.0000.0001. Root bridge kim?",
      options: ["SW1", "SW2", "SW3", "Hech kim"],
      answerIndex: 1,
      explanation: "Avval priority solishtiriladi: 4096 eng kichik, shuning uchun SW2. MAC faqat priority teng bo'lsa hisobga olinadi.",
    },
    {
      type: "learn",
      title: "Port rollari va narx",
      body: "Root tanlangach, har port rol oladi. Yo'l «narxi» port tezligiga bog'liq: tezroq — arzonroq.",
      points: [
        "Root port — root'gacha eng arzon yo'l (har root bo'lmagan switch'da bitta).",
        "Designated port — har segmentda trafikni uzatuvchi port.",
        "Alternate (bloklangan) port — zaxira, kadr uzatmaydi.",
        "Narx: 10 Gbit/s = 2, 1 Gbit/s = 4, 100 Mbit/s = 19, 10 Mbit/s = 100.",
      ],
    },
    {
      type: "learn",
      title: "Root port'ni hisoblash",
      body: "Root bo'lmagan switch root'gacha bo'lgan barcha yo'llar narxini yig'adi va eng arzonini root port qiladi. Misol: SW3 root'ga bevosita 100 Mbit/s kanal bilan (19) ulangan, shuningdek SW2 orqali ikkita 1 Gbit/s kanal bilan (4 + 4).",
      terminal: ["Bevosita:      19", "SW2 orqali:    4 + 4 = 8   ← arzonroq", "Root port — SW2 tomonga qaragan port"],
      visual: {
        kind: "flow",
        title: "SW3 root'gacha ikki yo'lning narxini solishtiradi",
        nodes: [
          { id: "s1", label: "SW1 (root)", device: "switch", at: [1, 0] },
          { id: "s2", label: "SW2", device: "switch", at: [0, 1] },
          { id: "s3", label: "SW3", device: "switch", at: [2, 1] },
        ],
        links: [
          { a: "s1", b: "s2", label: "1G · 4" },
          { a: "s2", b: "s3", label: "1G · 4" },
          { a: "s1", b: "s3", label: "100M · 19" },
        ],
        frames: [
          {
            caption: "1-yo'l: SW3 → SW1 to'g'ridan-to'g'ri, 100 Mbit/s kanal: narx 19.",
            packets: [{ path: ["s3", "s1"], label: "19", tone: "amber" }],
            table: { title: "SW3 dan root'gacha", rows: ["To'g'ridan-to'g'ri: 19"] },
          },
          {
            caption: "2-yo'l: SW3 → SW2 → SW1, ikkita 1 Gbit/s kanal: 4 + 4 = 8.",
            packets: [{ path: ["s3", "s2", "s1"], label: "4 + 4", tone: "green" }],
            table: { title: "SW3 dan root'gacha", rows: ["To'g'ridan-to'g'ri: 19", "SW2 orqali: 8 ← arzonroq"] },
          },
          {
            caption: "8 < 19: SW3 ning root porti — SW2 tomonga qaragan port. To'g'ridan-to'g'ri kanaldagi port esa bloklanadi (alternate).",
            blocked: [["s1", "s3"]],
            focus: ["s3"],
            table: { title: "SW3 dan root'gacha", rows: ["To'g'ridan-to'g'ri: 19 → alternate (bloklangan)", "SW2 orqali: 8 → root port"] },
          },
        ],
      },
    },
    {
      type: "input",
      question: "SW4 root'ga ikki yo'l bilan bog'langan: A — uchta 1 Gbit/s kanal orqali, B — bitta 100 Mbit/s kanal orqali. A yo'lining umumiy narxi qancha?",
      answers: ["12"],
      hint: "1 Gbit/s narxi 4.",
      explanation: "4 + 4 + 4 = 12 — bu B yo'lidan (19) arzon, shuning uchun root port A tomonda.",
      placeholder: "Son",
    },
    {
      type: "learn",
      title: "Port holatlari",
      body: "Klassik STP (802.1D) da port forwarding'gacha bir necha bosqichdan o'tadi — bu 30–50 soniyagacha cho'ziladi. Rapid PVST+ (802.1w) buni bir necha soniyagacha qisqartiradi.",
      visual: {
        kind: "timeline",
        stages: [
          { label: "Blocking", duration: "20 s (max age)", tone: "red", note: "Faqat BPDU tinglaydi, kadr uzatmaydi va MAC o'rganmaydi." },
          { label: "Listening", duration: "15 s", tone: "amber", note: "Port o'z rolini aniqlaydi: root, designated yoki bloklangan bo'lib qoladimi." },
          { label: "Learning", duration: "15 s", tone: "cyan", note: "MAC manzillarni o'rganadi, lekin hali kadr uzatmaydi." },
          { label: "Forwarding", duration: "jami 30–50 s", tone: "green", note: "Kadrlarni uzatadi. Rapid PVST+ shu yo'lni bir necha soniyagacha qisqartiradi." },
        ],
      },
    },
    {
      type: "order",
      title: "Holatlarni tartiblang",
      prompt: "Klassik STP port holatlarini yoqilgandan forwarding'gacha tartiblang.",
      items: ["Blocking", "Listening", "Learning", "Forwarding"],
    },
    {
      type: "learn",
      title: "Rapid PVST+ rollari va qo'shimcha himoya",
      body: "Zamonaviy tarmoqlarda RSTP (Rapid PVST+) ishlatiladi. Unda holatlar uchta: discarding, learning, forwarding. Rollar: root, designated, alternate (root'ga zaxira yo'l) va backup.",
      points: [
        "Root Guard — taqsimlovchi switch'ning pastga qaragan portlariga: u yerdan «yaxshiroq» BPDU kelsa, port bloklanadi va root o'z joyida qoladi.",
        "Loop Guard — BPDU kelishi to'xtagan bloklangan port o'z-o'zidan forwarding'ga o'tib ketmasligi uchun.",
      ],
    },
    {
      type: "learn",
      title: "PortFast va BPDU Guard",
      body: "Kompyuter ulangan port halqa hosil qilmaydi, uni kutishga majburlash shart emas. PortFast portni darhol forwarding'ga o'tkazadi. BPDU Guard esa shu portga switch ulansa (BPDU kelsa), portni o'chirib qo'yadi.",
      points: ["PortFast — faqat access portlarga (kompyuter, printer).", "Switch'lararo portlarga hech qachon PortFast qo'ymang."],
      visual: {
        kind: "flow",
        title: "PortFast kompyuterni tez ulaydi, BPDU Guard begona switch'ni o'chiradi",
        nodes: [
          { id: "sw", label: "SW1", device: "switch", at: [1, 0] },
          { id: "pc", label: "Kompyuter", device: "pc", at: [0, 1], sub: "Fa0/5" },
          { id: "rogue", label: "Begona switch", device: "hub", at: [2, 1], sub: "Fa0/24" },
        ],
        links: [
          { a: "sw", b: "pc" },
          { a: "sw", b: "rogue" },
        ],
        frames: [
          {
            caption: "PortFast: kompyuter ulanishi bilan port darhol forwarding — 30 soniya kutish yo'q, DHCP ham vaqtida ishlaydi.",
            packets: [{ path: ["pc", "sw"], label: "DHCP", tone: "green" }],
          },
          {
            caption: "Kimdir xuddi shunday portga uyidan switch olib kelib uladi. U BPDU yuboradi…",
            packets: [{ path: ["rogue", "sw"], label: "BPDU", tone: "red" }],
          },
          {
            caption: "…BPDU Guard portni darhol o'chiradi (err-disabled). Halqa xavfi bartaraf etildi.",
            blocked: [["sw", "rogue"]],
            focus: ["sw"],
            table: { title: "show interfaces status", rows: ["Fa0/5   connected     1  a-full  a-1000", "Fa0/24  err-disabled  1  auto    auto"] },
          },
        ],
      },
    },
    {
      type: "cli",
      title: "SW1 ni root qiling va access portlarni himoyalang",
      scenario: "SW1 tarmoq markazida turibdi. Uni VLAN 10 uchun root bridge qiling, Rapid PVST+ ga o'tkazing va Fa0/1 (kompyuter porti) ni himoyalang.",
      lines: [
        { prompt: "SW1>", task: "Imtiyozli rejimga o'ting.", accept: ["enable"], explain: "SW1#." },
        { prompt: "SW1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "STP rejimini Rapid PVST+ ga o'zgartiring.", accept: ["spanning-tree mode rapid-pvst"], explain: "Endi tarmoq uzilishdan bir necha soniyada tiklanadi." },
        {
          prompt: "SW1(config)#",
          task: "SW1 ni VLAN 10 uchun asosiy root bridge qiling.",
          accept: ["spanning-tree vlan 10 root primary"],
          explain: "IOS SW1 priority'sini 24576 ga (yoki zarur bo'lsa undan ham kichikroq) tushirdi: endi u root.",
        },
        { prompt: "SW1(config)#", task: "FastEthernet0/1 interfeysiga kiring.", accept: ["interface fastEthernet0/1"], explain: "Kompyuter ulangan port." },
        { prompt: "SW1(config-if)#", task: "PortFast'ni yoqing.", accept: ["spanning-tree portfast"], explain: "Port darhol forwarding'ga o'tadi: kompyuter IP'ni tezroq oladi." },
        { prompt: "SW1(config-if)#", task: "BPDU Guard'ni yoqing.", accept: ["spanning-tree bpduguard enable"], explain: "Bu portga switch ulansa, port err-disabled holatiga o'tadi." },
        { prompt: "SW1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "SW1#." },
        {
          prompt: "SW1#",
          task: "VLAN 10 uchun STP holatini ko'ring.",
          accept: ["show spanning-tree vlan 10"],
          explain: "«This bridge is the root» — SW1 root bo'ldi.",
          output: [
            "VLAN0010",
            "  Spanning tree enabled protocol rstp",
            "  Root ID    Priority    24586",
            "             This bridge is the root",
          ],
        },
      ],
    },
    {
      type: "quiz",
      question: "PortFast qaysi portlarga yoqiladi?",
      options: ["Switch'lararo portlarga", "Faqat kompyuter va printer ulangan access portlarga", "Trunk portlarga", "Barcha portlarga"],
      answerIndex: 1,
      explanation: "PortFast STP kutishini o'tkazib yuboradi. Switch'lararo portda bu halqa xavfini tug'diradi.",
    },
    {
      type: "lab",
      title: "Packet Tracer: halqani kuzating",
      tasks: [
        "3 ta 2960 switch'ni uchburchak qilib ulang (har biri qolgan ikkitasiga).",
        "Har switch'da show spanning-tree bajaring: root kim, qaysi port bloklangan (PT'da to'q sariq chiroq)?",
        "Boshqa switch'ni root qiling va bloklangan port qanday o'zgarganini kuzating.",
        "Faol kabellardan birini o'chiring va zaxira port ochilishini kuzating.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "show spanning-tree", note: "Root ID, o'z Bridge ID'si va har portning roli/holati." },
          { command: "spanning-tree vlan 1 root primary", note: "Shu switch'ni VLAN 1 uchun root qiladi." },
          { command: "show spanning-tree", note: "Qaysi port endi Altn (bloklangan) ekanini qayta tekshiring." },
        ],
      },
      expected: "Root o'zgarganda bloklangan port boshqa joyga ko'chadi. Kabel uzilganda bloklangan port forwarding'ga o'tadi.",
    },
    {
      type: "practice",
      title: "Qog'ozda STP",
      instructions: [
        "3 switch'li uchburchak chizing. Har biriga priority va MAC yozing (o'zingiz o'ylab toping).",
        "Root bridge'ni aniqlang.",
        "Har root bo'lmagan switch'da root portni, so'ng bloklanadigan portni belgilang.",
      ],
    },
  ],
};
