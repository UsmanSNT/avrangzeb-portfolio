import type { Lesson } from "../types";

export const staticRouting: Lesson = {
  id: "static-routing",
  title: "Statik marshrutlash",
  summary: "Router'ga uzoq tarmoqlarga yo'lni qo'lda o'rgatish: statik, default va zaxira marshrutlar.",
  estimatedMinutes: 55,
  goals: [
    "ip route buyrug'ini to'g'ri yozasiz",
    "Qaytish marshruti nega kerakligini tushuntirasiz",
    "Administrative distance va zaxira (floating) marshrutni bilasiz",
  ],
  requires: "Cisco Packet Tracer",
  recap: [
    "ip route <tarmoq> <maska> <next-hop> — uzoq tarmoqqa yo'l.",
    "Aloqa ikki tomonlama: har router'da qaytish marshruti bo'lishi kerak.",
    "AD qanchalik kichik bo'lsa, manba shunchalik ishonchli: connected 0, static 1, OSPF 110.",
  ],
  steps: [
    {
      type: "learn",
      title: "Router faqat qo'shnilarini biladi",
      body: "Router o'z interfeyslariga ulangan tarmoqlarni (connected) avtomatik biladi. Undan narigi tarmoqlarni bilmaydi va bunday paketni tashlab yuboradi. Unga yo'lni o'rgatish kerak: qo'lda (statik) yoki protokol bilan (dinamik).",
      visual: {
        kind: "flow",
        title: "R1 LAN2 ga yo'lni bilmaguncha paketni tashlaydi",
        nodes: [
          { id: "pc1", label: "LAN1", device: "pc", at: [0, 0], sub: "192.168.1.0/24" },
          { id: "r1", label: "R1", device: "router", at: [1, 0], sub: "10.0.0.1" },
          { id: "r2", label: "R2", device: "router", at: [2, 0], sub: "10.0.0.2" },
          { id: "pc2", label: "LAN2", device: "pc", at: [3, 0], sub: "192.168.2.0/24" },
        ],
        links: [
          { a: "pc1", b: "r1" },
          { a: "r1", b: "r2", medium: "serial" },
          { a: "r2", b: "pc2" },
        ],
        frames: [
          {
            caption: "R1 faqat o'ziga ulangan tarmoqlarni biladi (C — connected).",
            focus: ["r1"],
            table: { title: "R1 marshrut jadvali", rows: ["C 192.168.1.0/24  Gi0/0", "C 10.0.0.0/30     Se0/0/0"] },
          },
          {
            caption: "LAN1 dan 192.168.2.10 ga ping: R1 jadvalida bunday tarmoq yo'q — paket tashlanadi.",
            packets: [{ path: ["pc1", "r1"], label: "→ 192.168.2.10", drop: true }],
            table: { title: "R1 marshrut jadvali", rows: ["C 192.168.1.0/24  Gi0/0", "C 10.0.0.0/30     Se0/0/0"] },
          },
          {
            caption: "Statik marshrut qo'shildi: «192.168.2.0/24 ga — 10.0.0.2 orqali». Endi paket R2 ga, undan LAN2 ga yetadi.",
            packets: [{ path: ["pc1", "r1", "r2", "pc2"], label: "→ 192.168.2.10", tone: "green" }],
            table: {
              title: "R1 marshrut jadvali",
              rows: ["C 192.168.1.0/24  Gi0/0", "C 10.0.0.0/30     Se0/0/0", "S 192.168.2.0/24 [1/0] via 10.0.0.2"],
            },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "ip route buyrug'i",
      body: "Statik marshrut uch qismdan iborat: qaysi tarmoqqa, uning maskasi va paketni kimga berish (next-hop — qo'shni router manzili).",
      terminal: ["R1(config)# ip route 192.168.2.0 255.255.255.0 10.0.0.2", "                   |tarmoq     |maska         |next-hop"],
    },
    {
      type: "quiz",
      question: "R1 192.168.2.0/24 ga yo'l sifatida qaysi next-hop'ni ko'rsatadi?",
      options: ["10.0.0.1", "10.0.0.2", "192.168.1.1", "192.168.2.1"],
      answerIndex: 1,
      explanation: "Next-hop — R1 to'g'ridan-to'g'ri yetib boradigan qo'shni router manzili, ya'ni R2 ning 10.0.0.2 manzili.",
    },
    {
      type: "learn",
      title: "Qaytish yo'li ham kerak",
      body: "Eng ko'p uchraydigan xato: marshrut faqat bir tomonda sozlanadi. Ping so'rovi LAN2 ga yetib boradi, lekin javob qaytolmaydi, chunki R2 192.168.1.0/24 ga yo'lni bilmaydi.",
      terminal: ["R2(config)# ip route 192.168.1.0 255.255.255.0 10.0.0.1"],
      visual: {
        kind: "flow",
        title: "So'rov yetib boradi, lekin javob qaytolmaydi",
        nodes: [
          { id: "pc1", label: "LAN1", device: "pc", at: [0, 0], sub: "192.168.1.10" },
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "r2", label: "R2", device: "router", at: [2, 0] },
          { id: "pc2", label: "LAN2", device: "pc", at: [3, 0], sub: "192.168.2.10" },
        ],
        links: [
          { a: "pc1", b: "r1" },
          { a: "r1", b: "r2", medium: "serial" },
          { a: "r2", b: "pc2" },
        ],
        frames: [
          {
            caption: "Ping so'rovi R1 dagi statik marshrut tufayli LAN2 ga yetib bordi.",
            packets: [{ path: ["pc1", "r1", "r2", "pc2"], label: "Echo request" }],
          },
          {
            caption: "Javob 192.168.1.10 ga ketishi kerak, lekin R2 bu tarmoqni bilmaydi va javobni tashlaydi. Ping «Request timed out».",
            packets: [{ path: ["pc2", "r2"], label: "Echo reply", tone: "green", drop: true }],
            table: { title: "R2 marshrut jadvali", rows: ["C 192.168.2.0/24", "C 10.0.0.0/30", "192.168.1.0/24 — yo'q!"] },
          },
          {
            caption: "R2 ga ham qaytish marshruti qo'shildi. Endi javob ham manziliga yetadi — ping ishlaydi.",
            packets: [{ path: ["pc2", "r2", "r1", "pc1"], label: "Echo reply", tone: "green" }],
            table: { title: "R2 marshrut jadvali", rows: ["C 192.168.2.0/24", "C 10.0.0.0/30", "S 192.168.1.0/24 via 10.0.0.1"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "R1 da LAN2 ga marshrut bor, lekin LAN1 dan LAN2 ga ping ishlamaydi. Eng ehtimoliy sabab?",
      options: ["R2 da LAN1 ga qaytish marshruti yo'q", "R1 da hostname yo'q", "Kabel juda uzun", "DNS ishlamayapti"],
      answerIndex: 0,
      explanation: "Javob paketi R2 dan LAN1 ga qaytishi kerak. R2 bu yo'lni bilmasa, javob tashlab yuboriladi.",
    },
    {
      type: "learn",
      title: "Default marshrut",
      body: "Internetdagi barcha tarmoqlarni yozib chiqib bo'lmaydi. Default marshrut «boshqa hamma narsa shu yoqqa» deydi. Ofis router'ida u odatda provayderga (ISP) qaraydi.",
      terminal: ["R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1"],
      visual: {
        kind: "flow",
        title: "Jadvalda topilmagan har qanday manzil provayderga yuboriladi",
        nodes: [
          { id: "lan", label: "Ofis", device: "pc", at: [0, 0], sub: "192.168.1.0/24" },
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "isp", label: "ISP", device: "cloud", at: [2, 0], sub: "203.0.113.1" },
        ],
        links: [
          { a: "lan", b: "r1" },
          { a: "r1", b: "isp", medium: "fiber" },
        ],
        frames: [
          {
            caption: "Xodim 8.8.8.8 ga murojaat qildi. R1 jadvalida aniq yozuv yo'q — default marshrut ishlaydi.",
            packets: [{ path: ["lan", "r1", "isp"], label: "→ 8.8.8.8", tone: "violet" }],
            table: { title: "R1 marshrut jadvali", rows: ["C 192.168.1.0/24", "S* 0.0.0.0/0 via 203.0.113.1"] },
          },
          {
            caption: "Boshqa sayt ham — xuddi o'sha yo'l bilan. Bitta yozuv butun internetni qamraydi.",
            packets: [{ path: ["lan", "r1", "isp"], label: "→ 93.184.216.34", tone: "violet" }],
            table: { title: "R1 marshrut jadvali", rows: ["C 192.168.1.0/24", "S* 0.0.0.0/0 via 203.0.113.1"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Administrative distance (AD)",
      body: "Bitta tarmoqqa turli manbalardan yo'l bo'lsa, router eng ishonchli manbani tanlaydi. Ishonchlilik AD bilan o'lchanadi: qanchalik kichik, shunchalik yaxshi.",
      points: ["Connected — 0", "Static — 1", "EIGRP — 90", "OSPF — 110", "RIP — 120"],
    },
    {
      type: "quiz",
      question: "Bitta tarmoqqa statik marshrut ham, OSPF marshruti ham bor. Router qaysi birini ishlatadi?",
      options: ["OSPF, chunki u dinamik", "Statik, chunki AD 1 < 110", "Ikkalasini navbat bilan", "Hech birini"],
      answerIndex: 1,
      explanation: "Kichik AD yutadi: statik (1) OSPF (110) dan ishonchliroq hisoblanadi.",
    },
    {
      type: "learn",
      title: "Zaxira (floating) statik marshrut",
      body: "Statik marshrutga ataylab katta AD bersangiz, u asosiy yo'l ishlaguncha «suzib» turadi va jadvalga kirmaydi. Asosiy yo'l yo'qolsa, zaxira avtomatik ishga tushadi.",
      terminal: ["R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1", "R1(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 5", "                                              zaxira, AD = 5"],
      visual: {
        kind: "flow",
        title: "Asosiy kanal uzilganda zaxira marshrut o'zi ishga tushadi",
        nodes: [
          { id: "lan", label: "Ofis", device: "pc", at: [0, 0.5] },
          { id: "r1", label: "R1", device: "router", at: [1, 0.5] },
          { id: "isp1", label: "ISP 1 · optika", device: "cloud", at: [2, 0], sub: "203.0.113.1" },
          { id: "isp2", label: "ISP 2 · zaxira", device: "cloud", at: [2, 1], sub: "198.51.100.1" },
        ],
        links: [
          { a: "lan", b: "r1" },
          { a: "r1", b: "isp1", medium: "fiber" },
          { a: "r1", b: "isp2", medium: "serial" },
        ],
        frames: [
          {
            caption: "Asosiy marshrut (AD 1) ishlayapti. Zaxira (AD 5) «suzib» turadi — jadvalda ko'rinmaydi.",
            packets: [{ path: ["lan", "r1", "isp1"], label: "Internet" }],
            table: { title: "R1 marshrut jadvali", rows: ["S* 0.0.0.0/0 [1/0] via 203.0.113.1"] },
          },
          {
            caption: "Optik kabel uzildi: asosiy marshrut jadvaldan o'chadi.",
            blocked: [["r1", "isp1"]],
            packets: [{ path: ["lan", "r1", "isp1"], label: "Internet", drop: true }],
            table: { title: "R1 marshrut jadvali", rows: ["(asosiy yo'l yo'qoldi)"] },
          },
          {
            caption: "Zaxira marshrut avtomatik jadvalga kiradi — ofis internet zaxira provayder orqali ishlashda davom etadi.",
            blocked: [["r1", "isp1"]],
            packets: [{ path: ["lan", "r1", "isp2"], label: "Internet", tone: "green" }],
            table: { title: "R1 marshrut jadvali", rows: ["S* 0.0.0.0/0 [5/0] via 198.51.100.1"] },
          },
        ],
      },
    },
    {
      type: "input",
      question: "OSPF orqali o'rganilgan yo'lga zaxira bo'lishi uchun statik marshrutning AD qiymati kamida qancha bo'lishi kerak?",
      answers: ["111"],
      hint: "OSPF AD = 110. Zaxira undan kattaroq bo'lishi kerak.",
      explanation: "AD 111 yoki undan katta bo'lsa, OSPF yo'li bor paytda statik marshrut ishlatilmaydi.",
      placeholder: "Son",
    },
    {
      type: "cli",
      title: "R1 da marshrutlarni sozlang",
      scenario: "R1 LAN2 (192.168.2.0/24) ga R2 orqali (10.0.0.2) yetishi kerak. Internetga yo'l esa ISP router (203.0.113.1) orqali.",
      lines: [
        { prompt: "R1>", task: "Imtiyozli rejimga o'ting.", accept: ["enable"], explain: "R1#." },
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "R1(config)#." },
        { prompt: "R1(config)#", task: "192.168.2.0/24 ga 10.0.0.2 orqali statik marshrut qo'shing.", accept: ["ip route 192.168.2.0 255.255.255.0 10.0.0.2"], explain: "LAN2 ga yo'l jadvalga «S» belgisi bilan qo'shildi." },
        { prompt: "R1(config)#", task: "Default marshrutni 203.0.113.1 ga yo'naltiring.", accept: ["ip route 0.0.0.0 0.0.0.0 203.0.113.1"], explain: "Gateway of last resort — noma'lum tarmoqlar ISP'ga ketadi." },
        { prompt: "R1(config)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "R1#." },
        {
          prompt: "R1#",
          task: "Marshrut jadvalini ko'ring.",
          accept: ["show ip route"],
          explain: "S — statik, S* — default statik, C — ulangan tarmoq, L — interfeysning o'z manzili. [1/0] — AD 1, metrika 0.",
          output: [
            "Gateway of last resort is 203.0.113.1 to network 0.0.0.0",
            "C    10.0.0.0/30 is directly connected, GigabitEthernet0/1",
            "L    10.0.0.1/32 is directly connected, GigabitEthernet0/1",
            "C    192.168.1.0/24 is directly connected, GigabitEthernet0/0",
            "L    192.168.1.1/32 is directly connected, GigabitEthernet0/0",
            "S    192.168.2.0/24 [1/0] via 10.0.0.2",
            "S*   0.0.0.0/0 [1/0] via 203.0.113.1",
          ],
        },
      ],
    },
    {
      type: "learn",
      title: "Statik marshrut turlari va IPv6",
      body: "Statik marshrut uch xil yozilishi mumkin. IPv6 uchun ham xuddi shu g'oya.",
      terminal: [
        "ip route 192.168.2.0 255.255.255.0 10.0.0.2                    next-hop",
        "ip route 192.168.2.0 255.255.255.0 gigabitEthernet0/1          chiqish interfeysi (faqat point-to-point uchun)",
        "ip route 192.168.2.0 255.255.255.0 gigabitEthernet0/1 10.0.0.2 to'liq ko'rsatilgan",
        "ipv6 route 2001:db8:2::/64 2001:db8:12::2                       IPv6 statik marshrut",
        "ipv6 route ::/0 2001:db8:12::2                                  IPv6 default",
      ],
    },
    {
      type: "quiz",
      question: "IPv6 default statik marshrut qanday yoziladi?",
      options: ["ipv6 route 0.0.0.0 0.0.0.0 ...", "ipv6 route ::/0 <next-hop>", "ipv6 route default <next-hop>", "ip route ::/0 <next-hop>"],
      answerIndex: 1,
      explanation: "::/0 — IPv6'dagi «hamma manzillar», xuddi IPv4'dagi 0.0.0.0/0.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: marshrut jadvali",
      prompt: "Router marshrut jadvalini ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "show ip route", os: "To'liq" },
        { command: "sh ip ro", os: "Qisqa" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "Packet Tracer: ikki router, ikki LAN",
      tasks: [
        "2 ta 2911 router, 2 ta switch va 2 ta PC qo'ying (topologiya yuqoridagi rasmdagidek).",
        "R1 Gi0/0 = 192.168.1.1/24, R1 Gi0/1 = 10.0.0.1/30; R2 Gi0/1 = 10.0.0.2/30, R2 Gi0/0 = 192.168.2.1/24.",
        "PC1 = 192.168.1.10 (gateway .1), PC2 = 192.168.2.10 (gateway .1).",
        "Avval faqat R1 da marshrut qo'shib ping qiling, so'ng R2 da qaytish marshrutini qo'shing.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "ip route 192.168.2.0 255.255.255.0 10.0.0.2", note: "R1 da: LAN2 ga yo'l." },
          { command: "ping 192.168.2.10", note: "PC1 dan. Hali ishlamasligi kerak — nega? (javob qaytolmaydi)" },
          { command: "ip route 192.168.1.0 255.255.255.0 10.0.0.1", note: "R2 da: LAN1 ga qaytish yo'li." },
          { command: "ping 192.168.2.10", note: "PC1 dan qayta. Endi ishlaydi.", ifFails: "Interfeyslar no shutdown bilan yoqilganini va IP'larni tekshiring." },
        ],
      },
      expected: "Bir tomonlama marshrut bilan ping ishlamaydi; qaytish marshruti qo'shilgach ishlaydi.",
    },
    {
      type: "practice",
      title: "Uch router'li zanjir",
      instructions: [
        "Qog'ozga R1 — R2 — R3 zanjirini chizing; har router'ga bitta LAN bering.",
        "Har router uchun barcha uzoq LAN'larga statik marshrutlarni yozing.",
        "Jami nechta ip route kerak bo'ldi? Nega dinamik protokollar o'ylab topilganini his qiling.",
      ],
    },
  ],
};
