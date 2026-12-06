import type { Lesson } from "../types";

export const ospf: Lesson = {
  id: "ospf",
  title: "OSPF: dinamik marshrutlash",
  summary: "Router'lar yo'llarni o'zlari o'rganadi: qo'shnichilik, router ID, wildcard maska va xarajat.",
  estimatedMinutes: 65,
  goals: [
    "OSPF qanday ishlashini va qo'shnichilik shartlarini tushuntirasiz",
    "Wildcard maskani hisoblaysiz",
    "Bitta zonali (area 0) OSPF'ni sozlab, tekshirasiz",
  ],
  requires: "Cisco Packet Tracer; 6-darsdagi ikki router'li laboratoriya",
  recap: [
    "OSPF — link-state: har router tarmoq xaritasini biladi va SPF bilan eng qisqa yo'lni hisoblaydi.",
    "network <manzil> <wildcard> area 0 — qaysi interfeyslar OSPF'da qatnashishini belgilaydi.",
    "Qo'shnichilik uchun: bir zona, bir subnet, bir xil Hello/Dead taymerlar.",
  ],
  steps: [
    {
      type: "learn",
      title: "Nega dinamik marshrutlash?",
      body: "10 ta router'li tarmoqda statik marshrutlar yuzlab qatorga yetadi, bitta kabel uzilsa esa hammasini qo'lda o'zgartirish kerak. Dinamik protokol router'larga yo'llarni o'zaro almashish va o'zgarishga avtomatik moslashishni o'rgatadi.",
      visual: {
        kind: "flow",
        title: "Kabel uzilganda dinamik protokol yangi yo'lni o'zi topadi",
        nodes: [
          { id: "lan", label: "Ofis", device: "pc", at: [0, 0.5] },
          { id: "r1", label: "R1", device: "router", at: [1, 0.5] },
          { id: "r2", label: "R2", device: "router", at: [2, 0] },
          { id: "r3", label: "R3", device: "router", at: [2, 1] },
          { id: "r4", label: "R4", device: "router", at: [3, 0.5] },
          { id: "srv", label: "Server", device: "server", at: [4, 0.5] },
        ],
        links: [
          { a: "lan", b: "r1" },
          { a: "r1", b: "r2" },
          { a: "r1", b: "r3" },
          { a: "r2", b: "r4" },
          { a: "r3", b: "r4" },
          { a: "r4", b: "srv" },
        ],
        frames: [
          {
            caption: "Trafik R2 orqali serverga ketyapti.",
            packets: [{ path: ["lan", "r1", "r2", "r4", "srv"], label: "Trafik" }],
          },
          {
            caption: "R2–R4 kabeli uzildi. Statik marshrutlar bo'lsa, paketlar administrator kelib qo'lda o'zgartirguncha yo'qolib turardi.",
            blocked: [["r2", "r4"]],
            packets: [{ path: ["lan", "r1", "r2"], label: "Trafik", drop: true }],
          },
          {
            caption: "OSPF router'lari o'zgarish haqida bir-biriga darhol xabar beradi (LSA).",
            blocked: [["r2", "r4"]],
            packets: [
              { path: ["r2", "r1", "r3"], label: "LSA", tone: "violet" },
              { path: ["r4", "r3"], label: "LSA", tone: "violet" },
            ],
          },
          {
            caption: "Har router yo'lni qayta hisoblaydi — soniyalar ichida trafik R3 orqali boradi. Hech kim aralashmadi.",
            blocked: [["r2", "r4"]],
            packets: [{ path: ["lan", "r1", "r3", "r4", "srv"], label: "Trafik", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "OSPF qanday ishlaydi",
      body: "OSPF — ochiq standart, link-state protokol. Har router o'z ulanishlari haqida xabar tarqatadi, natijada hammada bir xil tarmoq xaritasi (LSDB) bo'ladi. Har router xaritadan Dijkstra (SPF) algoritmi bilan eng arzon yo'lni o'zi hisoblaydi.",
      points: ["Tez moslashadi (konvergensiya).", "Har qanday ishlab chiqaruvchi qurilmasida ishlaydi.", "Katta tarmoqlarni zonalarga (area) bo'ladi; markaz — area 0."],
      visual: {
        kind: "flow",
        title: "LSA'lar tarqaladi, har routerda bir xil xarita (LSDB) yig'iladi",
        nodes: [
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "r2", label: "R2", device: "router", at: [0, 1] },
          { id: "r3", label: "R3", device: "router", at: [2, 1] },
        ],
        links: [
          { a: "r1", b: "r2" },
          { a: "r1", b: "r3" },
          { a: "r2", b: "r3" },
        ],
        frames: [
          {
            caption: "R1 o'z ulanishlari haqida LSA tarqatadi: «Men R2 va R3 ga ulanganman».",
            packets: [
              { path: ["r1", "r2"], label: "LSA R1", tone: "violet" },
              { path: ["r1", "r3"], label: "LSA R1", tone: "violet" },
            ],
            table: { title: "LSDB (har routerda)", rows: ["R1: R2 ↔, R3 ↔"] },
          },
          {
            caption: "R2 va R3 ham o'z LSA'larini tarqatadi va olganlarini boshqalarga uzatadi.",
            packets: [
              { path: ["r2", "r3"], label: "LSA R2", tone: "violet" },
              { path: ["r3", "r1"], label: "LSA R3", tone: "violet" },
              { path: ["r2", "r1"], label: "LSA R2", tone: "violet" },
            ],
            table: { title: "LSDB (har routerda)", rows: ["R1: R2 ↔, R3 ↔", "R2: R1 ↔, R3 ↔", "R3: R1 ↔, R2 ↔"] },
          },
          {
            caption: "Endi hammada bir xil xarita. Har router undan Dijkstra (SPF) algoritmi bilan eng arzon yo'llarni o'zi hisoblaydi.",
            focus: ["r1", "r2", "r3"],
            table: { title: "LSDB (har routerda)", rows: ["R1: R2 ↔, R3 ↔", "R2: R1 ↔, R3 ↔", "R3: R1 ↔, R2 ↔", "→ SPF hisoblandi ✓"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Qo'shnichilik",
      body: "Router'lar Hello paketlari bilan bir-birini topadi: Ethernet'da har 10 soniyada. 40 soniya (Dead interval) javob bo'lmasa, qo'shni o'lgan hisoblanadi. Qo'shni bo'lish uchun parametrlar mos kelishi kerak.",
      points: ["Bir xil zona (area).", "Bir xil subnet va maska.", "Bir xil Hello va Dead taymerlari.", "Bir xil autentifikatsiya (agar bo'lsa)."],
      visual: {
        kind: "sequence",
        actors: ["R1", "R2"],
        messages: [
          {
            from: 0,
            to: 1,
            label: "Hello: area 0, Hello 10 s, Dead 40 s",
            note: "R1 Hello yuboradi (224.0.0.5). Ichida zona, taymerlar, maska — qo'shni bo'lish shartlari.",
          },
          {
            from: 1,
            to: 0,
            label: "Hello: parametrlar mos · men R1 ni ko'ryapman",
            note: "R2 parametrlarni solishtirdi: hammasi mos. Javobida R1 ning Router ID'sini qayd etadi.",
          },
          {
            from: 0,
            to: 1,
            label: "Hello: men ham R2 ni ko'ryapman → 2-Way",
            note: "Ikki tomon bir-birini Hello'da ko'rdi. Keyin bazalar almashinib, Full holatiga yetadi.",
          },
          {
            from: 1,
            to: 0,
            label: "Har 10 s da Hello — «tirikman»",
            note: "Hello'lar to'xtamaydi. 40 soniya javob bo'lmasa, qo'shni o'lgan hisoblanadi va yo'llar qayta hisoblanadi.",
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "R1 interfeysi area 0 da, R2 niki area 1 da. Ular qo'shni bo'ladimi?",
      options: ["Ha, OSPF hammasini birlashtiradi", "Yo'q, zona mos kelmaydi", "Faqat 40 soniyadan keyin", "Faqat router ID bir xil bo'lsa"],
      answerIndex: 1,
      explanation: "Bir kanaldagi interfeyslar bir xil zonada bo'lishi shart. Aks holda qo'shnichilik o'rnatilmaydi.",
    },
    {
      type: "learn",
      title: "Router ID",
      body: "Har OSPF router'ining noyob identifikatori bor — IPv4 manzilga o'xshash son. U shu tartibda tanlanadi.",
      points: ["1. router-id buyrug'i bilan qo'lda berilgani.", "2. Eng katta loopback interfeys manzili.", "3. Eng katta faol fizik interfeys manzili."],
    },
    {
      type: "order",
      title: "Router ID tanlash tartibi",
      prompt: "Router ID qaysi manbadan birinchi, qaysidan oxirgi olinishini tartiblang.",
      items: ["router-id buyrug'i", "Eng katta loopback manzili", "Eng katta faol interfeys manzili"],
    },
    {
      type: "learn",
      title: "Wildcard maska",
      body: "OSPF network buyrug'i va ACL'lar subnet maska o'rniga wildcard maska ishlatadi. U maskaning teskarisi: har oktetni 255 dan ayirasiz. Wildcard'da 0 — «mos kelishi shart», 1 — «farqi yo'q».",
      terminal: ["  255.255.255.255", "− 255.255.255.0     (/24 maska)", "= 0.0.0.255         (wildcard)"],
    },
    {
      type: "input",
      question: "255.255.255.252 (/30) maskasining wildcard'ini yozing.",
      answers: ["0.0.0.3"],
      hint: "255 − 252 = ?",
      explanation: "255 − 252 = 3, demak 0.0.0.3. Router'lararo /30 kanallarda aynan shu ishlatiladi.",
      placeholder: "Masalan: 0.0.0.255",
    },
    {
      type: "input",
      question: "255.255.255.192 (/26) maskasining wildcard'ini yozing.",
      answers: ["0.0.0.63"],
      hint: "255 − 192 = ?",
      explanation: "255 − 192 = 63, demak 0.0.0.63.",
      placeholder: "Masalan: 0.0.0.255",
    },
    {
      type: "trainer",
      title: "Wildcard trenajyori",
      prompt: "OSPF va ACL'da wildcard'ni xatosiz yozish shart. Ketma-ket 8 ta to'g'ri javob bering.",
      kind: "wildcard",
      goal: 8,
    },
    {
      type: "learn",
      title: "Xarajat (cost)",
      body: "OSPF yo'lni xarajat bo'yicha tanlaydi: xarajat = mos yozuv tezligi (standart 100 Mbit/s) ÷ interfeys tezligi. Yo'l xarajati — undagi barcha chiqish interfeyslari xarajatlari yig'indisi.",
      points: ["10 Mbit/s → 10", "100 Mbit/s → 1", "1 Gbit/s → ham 1 (minimal qiymat)! Shuning uchun zamonaviy tarmoqlarda mos yozuv tezligi oshiriladi."],
      visual: {
        kind: "flow",
        title: "OSPF xarajati eng kichik yo'lni tanlaydi",
        nodes: [
          { id: "r1", label: "R1", device: "router", at: [0, 0.5] },
          { id: "r2", label: "R2", device: "router", at: [1, 0] },
          { id: "r3", label: "R3", device: "router", at: [1, 1] },
          { id: "r4", label: "R4", device: "router", at: [2, 0.5] },
        ],
        links: [
          { a: "r1", b: "r2", label: "100M · 1" },
          { a: "r2", b: "r4", label: "100M · 1" },
          { a: "r1", b: "r3", label: "10M · 10" },
          { a: "r3", b: "r4", label: "100M · 1" },
        ],
        frames: [
          {
            caption: "R1 dan R4 ga ikki yo'l bor. Xarajat = 100 Mbit/s ÷ kanal tezligi.",
            focus: ["r1"],
            table: { title: "Yo'llar xarajati", rows: ["R2 orqali: 1 + 1 = 2", "R3 orqali: 10 + 1 = 11"] },
          },
          {
            caption: "Eng kichigi — R2 orqali (2). Trafik shu yo'ldan ketadi.",
            packets: [{ path: ["r1", "r2", "r4"], label: "cost 2", tone: "green" }],
            table: { title: "Yo'llar xarajati", rows: ["R2 orqali: 1 + 1 = 2 ✓", "R3 orqali: 10 + 1 = 11"] },
          },
          {
            caption: "Diqqat: 1 Gbit/s ham, 10 Gbit/s ham xarajati 1 — standart sozlamada OSPF ularni 100 Mbit/s'dan farqlamaydi.",
            focus: ["r2", "r4"],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Standart mos yozuv tezligida (100 Mbit/s) 10 Mbit/s kanalning OSPF xarajati qancha?",
      options: ["1", "10", "100", "110"],
      answerIndex: 1,
      explanation: "100 ÷ 10 = 10. (110 — bu OSPF'ning AD qiymati, xarajat emas.)",
    },
    {
      type: "cli",
      title: "R1 da OSPF'ni sozlang",
      scenario: "R1: LAN 192.168.1.0/24 (Gi0/0) va R2 ga kanal 10.0.0.0/30 (Gi0/1). Ikkalasini area 0 ga qo'shing; LAN tomonda OSPF qo'shni yo'q, u yerga Hello yubormang.",
      lines: [
        { prompt: "R1>", task: "Imtiyozli rejimga o'ting.", accept: ["enable"], explain: "R1#." },
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "R1(config)#." },
        { prompt: "R1(config)#", task: "1-raqamli OSPF jarayonini ishga tushiring.", accept: ["router ospf 1"], explain: "(config-router)# — OSPF sozlamalari. 1 — lokal jarayon raqami, qo'shnida boshqacha bo'lishi mumkin." },
        { prompt: "R1(config-router)#", task: "Router ID'ni 1.1.1.1 qiling.", accept: ["router-id 1.1.1.1"], explain: "Endi R1 OSPF'da 1.1.1.1 sifatida tanilgan." },
        { prompt: "R1(config-router)#", task: "LAN 192.168.1.0/24 ni area 0 ga qo'shing.", accept: ["network 192.168.1.0 0.0.0.255 area 0"], explain: "Gi0/0 OSPF'ga qo'shildi va bu tarmoq boshqalarga e'lon qilinadi." },
        { prompt: "R1(config-router)#", task: "R2 ga kanal 10.0.0.0/30 ni area 0 ga qo'shing.", accept: ["network 10.0.0.0 0.0.0.3 area 0"], explain: "Gi0/1 orqali R2 bilan qo'shnichilik boshlanadi." },
        { prompt: "R1(config-router)#", task: "Gi0/0 (LAN) ni passiv qiling.", accept: ["passive-interface gigabitEthernet0/0"], explain: "LAN e'lon qilinadi, lekin u yerga Hello yuborilmaydi: xavfsizroq va tejamli." },
        { prompt: "R1(config-router)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "R1#." },
        {
          prompt: "R1#",
          task: "OSPF qo'shnilarini ko'ring.",
          accept: ["show ip ospf neighbor"],
          explain: "FULL — qo'shnichilik to'liq o'rnatildi. DR — R2 bu segmentda tayinlangan router (router ID'si kattaroq).",
          output: [
            "Neighbor ID  Pri  State     Dead Time  Address   Interface",
            "2.2.2.2        1  FULL/DR   00:00:35   10.0.0.2  GigabitEthernet0/1",
          ],
        },
        {
          prompt: "R1#",
          task: "Marshrut jadvalidagi OSPF yo'llarini ko'ring.",
          accept: ["show ip route ospf", "show ip route"],
          explain: "O — OSPF orqali o'rganilgan. [110/2]: AD 110, xarajat 2 (1 + 1).",
          output: ["O    192.168.2.0/24 [110/2] via 10.0.0.2, 00:01:12, GigabitEthernet0/1"],
        },
      ],
    },
    {
      type: "quiz",
      question: "«O 192.168.2.0/24 [110/2] via 10.0.0.2» qatorida 110 nimani bildiradi?",
      options: ["Xarajat (cost)", "Administrative distance", "Hop soni", "Router ID"],
      answerIndex: 1,
      explanation: "Qavsdagi birinchi son — AD (OSPF uchun 110), ikkinchisi — metrika, ya'ni OSPF xarajati.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: OSPF qo'shnilari",
      prompt: "OSPF qo'shnilarini ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "show ip ospf neighbor", os: "To'liq" },
        { command: "sh ip ospf nei", os: "Qisqa" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "Packet Tracer: OSPF uchburchagi",
      tasks: [
        "6-darsdagi laboratoriyadan statik marshrutlarni olib tashlang (no ip route ...).",
        "Uchinchi router R3 qo'shing va R1, R2 bilan uchburchak qilib ulang (/30 kanallar).",
        "Har router'da OSPF area 0 ni sozlang, router ID: 1.1.1.1, 2.2.2.2, 3.3.3.3.",
        "Qo'shnilar va marshrutlarni tekshiring, so'ng R1–R2 kabelini o'chirib, yo'l R3 orqali o'zgarishini kuzating.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "no ip route 192.168.2.0 255.255.255.0 10.0.0.2", note: "Eski statik marshrutni o'chiradi (no — har qanday buyruqni bekor qiladi)." },
          { command: "router ospf 1", note: "OSPF jarayonini ochadi." },
          { command: "network 10.0.0.0 0.0.0.3 area 0", note: "Har ulangan tarmoq uchun mos wildcard bilan takrorlang." },
          { command: "show ip ospf neighbor", note: "Har router'da 2 ta qo'shni FULL holatda bo'lishi kerak.", ifFails: "Zona, subnet va interfeys holatini (no shutdown) tekshiring." },
          { command: "show ip route ospf", note: "Kabel uzilgandan keyin next-hop qanday o'zgarganini kuzating." },
        ],
      },
      expected: "Har router barcha LAN'larni «O» marshrut sifatida ko'radi. Kabel uzilganda bir necha soniyada muqobil yo'l paydo bo'ladi.",
    },
    {
      type: "practice",
      title: "Wildcard tezligi",
      instructions: [
        "Taymer ichida quyidagi maskalarning wildcard'ini yozing: /8, /16, /24, /25, /26, /27, /28, /29, /30.",
        "So'ng har biri uchun network buyrug'ini misol bilan yozing.",
        "Har kuni vaqtni qisqartiring.",
      ],
      seconds: 90,
    },
  ],
};
