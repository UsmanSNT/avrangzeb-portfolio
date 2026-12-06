import type { Lesson } from "../types";

export const acl: Lesson = {
  id: "acl",
  title: "ACL: trafikni filtrlash",
  summary: "Router'da kim, qayerga va qaysi xizmatga kira olishini qoidalar ro'yxati bilan boshqarish.",
  estimatedMinutes: 65,
  goals: [
    "ACL qanday tekshirilishini (yuqoridan pastga, yashirin deny) tushuntirasiz",
    "Standart va kengaytirilgan ACL farqini va joylashuv qoidasini bilasiz",
    "Nomli kengaytirilgan ACL yozib, interfeysga qo'llaysiz",
  ],
  requires: "Cisco Packet Tracer; 4-darsdagi laboratoriya",
  recap: [
    "Qoidalar yuqoridan pastga tekshiriladi, birinchi mos kelgani bajariladi; oxirida yashirin deny any.",
    "Standart ACL — faqat manba; kengaytirilgan — protokol, manba, manzil, port.",
    "Kengaytirilganini manbaga yaqin, standartni manzilga yaqin qo'ying.",
  ],
  steps: [
    {
      type: "learn",
      title: "ACL nima?",
      body: "ACL (Access Control List) — router interfeysiga qo'yiladigan permit/deny qoidalar ro'yxati. Har paket ro'yxat bilan solishtiriladi va o'tkaziladi yoki tashlab yuboriladi. ACL tarmoqdagi birinchi himoya chizig'i.",
      visual: {
        kind: "flow",
        title: "Router interfeysidagi ACL ruxsat etilganini o'tkazadi, qolganini tashlaydi",
        nodes: [
          { id: "sales", label: "Savdo", device: "pc", at: [0, 0], sub: "192.168.10.5" },
          { id: "guest", label: "Mehmon", device: "laptop", at: [0, 1], sub: "192.168.30.7" },
          { id: "r1", label: "R1 · ACL", device: "router", at: [1, 0.5] },
          { id: "srv", label: "Server", device: "server", at: [2, 0.5] },
        ],
        links: [
          { a: "sales", b: "r1" },
          { a: "guest", b: "r1" },
          { a: "r1", b: "srv" },
        ],
        frames: [
          {
            caption: "Savdo xodimining paketi ACL'ning 10-qatoriga mos keldi (permit) — serverga o'tadi.",
            packets: [{ path: ["sales", "r1", "srv"], label: "permit", tone: "green" }],
            table: { title: "ACL", rows: ["10 permit 192.168.10.0 0.0.0.255", "(yashirin) deny any"] },
          },
          {
            caption: "Mehmon paketi hech bir permit'ga mos emas — oxiridagi yashirin «deny any» uni tashlaydi.",
            packets: [{ path: ["guest", "r1"], label: "deny", tone: "red", drop: true }],
            table: { title: "ACL", rows: ["10 permit 192.168.10.0 0.0.0.255", "(yashirin) deny any ← mos keldi"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Tekshirish qoidalari",
      body: "Uchta qoidani yod oling — ACL xatolarining aksariyati shulardan.",
      points: [
        "Yuqoridan pastga tekshiriladi.",
        "Birinchi mos kelgan qator bajariladi, qolganlariga qaralmaydi.",
        "Oxirida ko'rinmas «deny any» bor: hech biriga mos kelmagan paket tashlanadi.",
      ],
      visual: {
        kind: "timeline",
        stages: [
          { label: "10 deny host 192.168.10.66", tone: "muted", note: "Paket manbasi 192.168.10.5 — bu qatorga mos emas. Keyingi qatorga o'tiladi." },
          { label: "20 permit 192.168.10.0 0.0.0.255", tone: "green", note: "Mos keldi! Paket o'tkaziladi va tekshiruv shu yerda tugaydi." },
          { label: "30 deny 192.168.20.0 0.0.0.255", tone: "muted", note: "Bu qatorga umuman qaralmaydi — birinchi mos kelgan qator allaqachon bajarildi." },
          { label: "(yashirin) deny any", tone: "red", note: "Hech bir qatorga mos kelmagan paketlar shu ko'rinmas qatorda tashlanadi." },
        ],
      },
    },
    {
      type: "order",
      title: "Paket ACL'dan qanday o'tadi",
      prompt: "Jarayonni tartiblang.",
      items: [
        "Paket interfeysga keladi",
        "1-qator bilan solishtiriladi",
        "Mos kelmasa, keyingi qatorga o'tiladi",
        "Mos kelsa, permit yoki deny bajariladi va tekshiruv to'xtaydi",
        "Hech biri mos kelmasa, yashirin deny any ishlaydi",
      ],
    },
    {
      type: "quiz",
      question: "ACL'da faqat bitta qator bor: «deny host 192.168.20.5». Nima bo'ladi?",
      options: [
        "Faqat 192.168.20.5 bloklanadi",
        "Barcha trafik bloklanadi",
        "Hech narsa bloklanmaydi",
        "Faqat 192.168.20.5 ga ruxsat beriladi",
      ],
      answerIndex: 1,
      explanation: "Qolgan hamma paketlar oxiridagi yashirin deny any'ga tushadi. Shuning uchun kamida bitta permit qatori kerak.",
    },
    {
      type: "learn",
      title: "Standart va kengaytirilgan",
      body: "ACL'lar raqam yoki nom bilan aniqlanadi.",
      points: [
        "Standart (1–99, 1300–1999): faqat manba IP'ni tekshiradi.",
        "Kengaytirilgan (100–199, 2000–2699): protokol, manba, manzil va port.",
        "Nomli ACL: raqam o'rniga ma'noli nom — o'qish va tahrirlash oson.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "Standart", tone: "cyan" },
          { title: "Kengaytirilgan", tone: "violet" },
        ],
        rows: [
          { label: "Raqamlar", values: ["1–99, 1300–1999", "100–199, 2000–2699"] },
          { label: "Nimani tekshiradi", values: ["Faqat manba IP", "Protokol, manba, manzil va port"] },
          { label: "Qayerga qo'yiladi", values: ["Manzilga yaqin", "Manbaga yaqin"] },
          { label: "Misol", values: ["permit 192.168.10.0 0.0.0.255", "deny tcp any host 10.0.0.5 eq 22"] },
        ],
      },
    },
    {
      type: "quiz",
      question: "access-list 110 ... qanday ACL?",
      options: ["Standart", "Kengaytirilgan", "Nomli", "IPv6"],
      answerIndex: 1,
      explanation: "100–199 diapazoni kengaytirilgan ACL'larga tegishli.",
    },
    {
      type: "learn",
      title: "Wildcard: host va any",
      body: "ACL ham wildcard maskadan foydalanadi. Ikki qisqartma ko'p ishlatiladi.",
      terminal: [
        "host 192.168.10.100  =  192.168.10.100 0.0.0.0        (bitta qurilma)",
        "any                  =  0.0.0.0 255.255.255.255       (har qanday)",
        "192.168.20.0 0.0.0.255                                 (butun /24 tarmoq)",
      ],
    },
    {
      type: "input",
      question: "192.168.30.0/24 tarmog'ini butunlay tanlash uchun ACL'da qanday wildcard yoziladi?",
      answers: ["0.0.0.255"],
      hint: "/24 maska 255.255.255.0. Teskarisi?",
      explanation: "0.0.0.255 — dastlabki uch oktet mos kelishi shart, oxirgisi farqi yo'q.",
      placeholder: "Wildcard",
    },
    {
      type: "learn",
      title: "Qayerga qo'yish kerak?",
      body: "ACL interfeysga yo'nalish bilan qo'llanadi: in — router'ga kirayotgan, out — chiqayotgan trafik. Har interfeysda har yo'nalish va protokol uchun bitta ACL.",
      points: [
        "Kengaytirilgan — manbaga yaqin: keraksiz trafik tarmoq bo'ylab yurmaydi.",
        "Standart — manzilga yaqin: u faqat manbani biladi, erta qo'yilsa ortiqcha narsani bloklaydi.",
      ],
      visual: {
        kind: "flow",
        title: "Kengaytirilgan ACL manbaga yaqin, standart ACL manzilga yaqin",
        nodes: [
          { id: "guest", label: "Mehmon", device: "laptop", at: [0, 0] },
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "r2", label: "R2", device: "router", at: [2, 0] },
          { id: "srv", label: "Server", device: "server", at: [3, 0] },
        ],
        links: [
          { a: "guest", b: "r1" },
          { a: "r1", b: "r2", medium: "serial" },
          { a: "r2", b: "srv" },
        ],
        frames: [
          {
            caption: "Kengaytirilgan ACL R1 ning kirishida: taqiqlangan trafik birinchi routerdayoq tashlanadi va WAN kanalni band qilmaydi.",
            packets: [{ path: ["guest", "r1"], label: "→ server:22", tone: "red", drop: true }],
          },
          {
            caption: "Standart ACL faqat manbani biladi. Uni R1 ga qo'ysangiz, mehmon hamma joyga kira olmay qoladi. Shuning uchun u server oldiga — R2 ning chiqishiga qo'yiladi.",
            packets: [{ path: ["guest", "r1", "r2"], label: "→ server", tone: "amber", drop: true }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Mehmonlar (VLAN 20) serverdagi saytga kirmasligi kerak. Kengaytirilgan ACL'ni qayerga qo'yasiz?",
      options: [
        "Server tomonidagi interfeysga, out",
        "Mehmonlar subinterfeysiga (Gi0/0.20), in",
        "ISP tomonga",
        "Hamma interfeyslarga",
      ],
      answerIndex: 1,
      explanation: "Kengaytirilgan ACL manbaga yaqin: mehmon trafigi router'ga kirgan zahoti filtrlanadi.",
    },
    {
      type: "cli",
      title: "Mehmonlarni serverdan ajrating",
      scenario: "Mehmonlar (192.168.20.0/24) 192.168.10.100 serveridagi veb-saytga (HTTP, 80-port) kirmasligi kerak. Boshqa barcha trafik ruxsat.",
      lines: [
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "R1(config)#." },
        { prompt: "R1(config)#", task: "GUEST-FILTER nomli kengaytirilgan ACL yarating.", accept: ["ip access-list extended GUEST-FILTER"], explain: "(config-ext-nacl)# — qoidalarni yozish rejimi." },
        {
          prompt: "R1(config-ext-nacl)#",
          task: "Mehmonlar tarmog'idan 192.168.10.100 ning 80-portiga TCP'ni taqiqlang.",
          accept: ["deny tcp 192.168.20.0 0.0.0.255 host 192.168.10.100 eq 80", "deny tcp 192.168.20.0 0.0.0.255 host 192.168.10.100 eq www"],
          explain: "Protokol, manba, manzil va port — kengaytirilgan ACL'ning to'liq qatori.",
        },
        { prompt: "R1(config-ext-nacl)#", task: "Qolgan barcha IP trafikka ruxsat bering.", accept: ["permit ip any any"], explain: "Busiz yashirin deny any mehmonlarning hamma trafigini to'sib qo'yardi." },
        { prompt: "R1(config-ext-nacl)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "R1(config)#." },
        { prompt: "R1(config)#", task: "Mehmonlar subinterfeysi Gi0/0.20 ga kiring.", accept: ["interface gigabitEthernet0/0.20"], explain: "Manbaga eng yaqin joy." },
        { prompt: "R1(config-subif)#", task: "ACL'ni kiruvchi trafikka qo'llang.", accept: ["ip access-group GUEST-FILTER in"], explain: "Mehmonlardan router'ga kirayotgan har paket tekshiriladi." },
        { prompt: "R1(config-subif)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "R1#." },
        {
          prompt: "R1#",
          task: "ACL'larni va mos kelishlar sonini ko'ring.",
          accept: ["show access-lists"],
          explain: "IOS 80-portni www deb ko'rsatadi. Qavsdagi son — qatorga mos kelgan paketlar.",
          output: ["Extended IP access list GUEST-FILTER", "    10 deny tcp 192.168.20.0 0.0.0.255 host 192.168.10.100 eq www (12 match(es))", "    20 permit ip any any (48 match(es))"],
        },
      ],
    },
    {
      type: "quiz",
      question: "Nega ACL oxiriga «permit ip any any» qo'shdik?",
      options: [
        "Router talab qiladi",
        "Aks holda yashirin deny any mehmonlarning qolgan trafigini ham to'sardi",
        "Tezlikni oshirish uchun",
        "Bu qator ixtiyoriy va hech narsa qilmaydi",
      ],
      answerIndex: 1,
      explanation: "Faqat deny qatori bo'lsa, qolgan barcha paketlar ham yashirin deny'ga tushadi.",
    },
    {
      type: "learn",
      title: "Nomli ACL'ni tahrirlash",
      body: "Nomli ACL'da har qatorning tartib raqami bor (10, 20, 30...). Shuning uchun o'rtaga yangi qator qo'shish yoki bitta qatorni o'chirish mumkin — butun ACL'ni qayta yozish shart emas.",
      terminal: [
        "R1(config)# ip access-list extended GUEST-FILTER",
        "R1(config-ext-nacl)# 15 deny tcp 192.168.20.0 0.0.0.255 host 192.168.10.100 eq 22",
        "R1(config-ext-nacl)# no 20",
        "R1(config-ext-nacl)# remark Mehmonlar uchun filtr — 2026-10",
      ],
    },
    {
      type: "cli",
      title: "SSH'ni faqat administratorga oching",
      scenario: "R1 ga SSH orqali faqat administrator kompyuteri (192.168.10.50) kira olsin. Buning uchun VTY liniyalariga standart ACL qo'yiladi.",
      lines: [
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)#." },
        { prompt: "R1(config)#", task: "5-raqamli standart ACL bilan faqat 192.168.10.50 ga ruxsat bering.", accept: ["access-list 5 permit host 192.168.10.50", "access-list 5 permit 192.168.10.50 0.0.0.0", "access-list 5 permit 192.168.10.50"], explain: "Qolganlar yashirin deny'ga tushadi." },
        { prompt: "R1(config)#", task: "VTY liniyalariga o'ting.", accept: ["line vty 0 4"], explain: "(config-line)#." },
        { prompt: "R1(config-line)#", task: "ACL 5 ni kiruvchi ulanishlarga qo'llang.", accept: ["access-class 5 in"], explain: "Interfeyslarda ip access-group, VTY liniyalarida esa access-class ishlatiladi." },
        { prompt: "R1(config-line)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "Endi boshqa manzildan SSH ulanish rad etiladi." },
      ],
    },
    {
      type: "trainer",
      title: "Wildcard trenajyori",
      prompt: "ACL yozishda eng ko'p xato — wildcard. Ketma-ket 8 ta to'g'ri javob bering.",
      kind: "wildcard",
      goal: 8,
    },
    {
      type: "type",
      title: "Qo'l xotirasi: ACL'larni ko'rish",
      prompt: "Router'dagi ACL'larni ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "show access-lists", os: "To'liq" },
        { command: "sh access-lists", os: "Qisqa" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "Packet Tracer: mehmon filtrini sinang",
      tasks: [
        "4-darsdagi laboratoriyaga VLAN 10 da Server qo'shing: 192.168.10.100, gateway 192.168.10.1, HTTP yoqilgan.",
        "Mehmon PC'dan (VLAN 20) brauzerda http://192.168.10.100 ni oching — ochilishi kerak.",
        "R1 da GUEST-FILTER ACL'ni sozlang va qo'llang.",
        "Mehmon PC'dan sayt va ping'ni qayta sinang.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "show access-lists", note: "Qoidalar va mos kelishlar sonini ko'rsatadi." },
          { command: "ping 192.168.10.100", note: "Mehmon PC'dan: ICMP taqiqlanmagan, ishlashi kerak." },
          { command: "http://192.168.10.100", note: "Mehmon PC brauzerida: endi ochilmasligi kerak." },
        ],
      },
      expected: "Mehmon serverga ping qila oladi, lekin veb-saytni ocholmaydi. VLAN 10 kompyuterlari saytni ochadi.",
    },
    {
      type: "practice",
      title: "ACL'ni qog'ozda yozing",
      instructions: [
        "Vazifa: VLAN 30 (192.168.30.0/24) faqat internetga chiqsin, ichki 192.168.0.0/16 tarmoqlarga kira olmasin.",
        "Nomli kengaytirilgan ACL qatorlarini va uni qayerga, qaysi yo'nalishda qo'yishni yozing.",
        "Yashirin deny'ni unutmaganingizni tekshiring.",
      ],
    },
  ],
};
