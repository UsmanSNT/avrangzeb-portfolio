import type { Lesson } from "../types";

export const switching: Lesson = {
  id: "switching",
  title: "Switch va MAC jadvali",
  summary: "Switch kadrlarni qanday yo'naltiradi. Packet Tracer'da birinchi tarmoqni qurasiz.",
  estimatedMinutes: 60,
  goals: [
    "Switch MAC jadvalini qanday to'ldirishini tushuntirib bera olasiz",
    "Learning, forwarding va flooding farqini bilasiz",
    "Packet Tracer'da ikki kompyuterni switch orqali ulaysiz",
  ],
  requires: "Cisco Packet Tracer (Cisco NetAcad'dan bepul)",
  recap: [
    "Switch kadrning manba MAC'ini o'rganadi, nishon MAC'ni jadvaldan qidiradi.",
    "Nishon noma'lum bo'lsa — flooding (kirish portidan tashqari hammasiga).",
    "show mac address-table — switch jadvalini ko'rsatadi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Switch — aqlli tarqatuvchi",
      body: "Switch bitta tarmoq ichidagi qurilmalarni ulaydi va kadrni faqat kerakli qurilmaga yetkazadi. U 2-qatlam (Data Link) qurilmasi va MAC manzillar bilan ishlaydi.",
      visual: {
        kind: "topology",
        nodes: [
          { id: "a", label: "PC-A", icon: "host" },
          { id: "b", label: "PC-B", icon: "host" },
          { id: "c", label: "PC-C", icon: "host" },
          { id: "sw", label: "Switch", icon: "switch" },
        ],
        links: [
          ["a", "sw"],
          ["b", "sw"],
          ["c", "sw"],
        ],
      },
    },
    {
      type: "learn",
      title: "Switch kadrni qanday yo'naltiradi",
      body: "Har kelgan kadr uchun switch to'rtta ish qiladi.",
      points: [
        "1. Kadr portga keladi.",
        "2. Manba MAC manzilni o'qib, jadvalga yozadi (MAC → port). Bu learning.",
        "3. Nishon MAC'ni jadvaldan qidiradi.",
        "4. Topsa — faqat shu portga yuboradi (forwarding).",
      ],
      visual: {
        kind: "flow",
        title: "Switch MAC manzillarni o'rganadi: learning, flooding, forwarding",
        nodes: [
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "a", label: "A", device: "pc", at: [0, 1], sub: "aa:aa" },
          { id: "b", label: "B", device: "pc", at: [1, 1], sub: "bb:bb" },
          { id: "c", label: "C", device: "pc", at: [2, 1], sub: "cc:cc" },
        ],
        links: [
          { a: "sw", b: "a", label: "Fa0/1" },
          { a: "sw", b: "b", label: "Fa0/2" },
          { a: "sw", b: "c", label: "Fa0/3" },
        ],
        frames: [
          {
            caption: "Switch yangi yoqilgan, MAC jadvali bo'sh. A kompyuter B ga kadr yuboryapti.",
            packets: [{ path: ["a", "sw"], label: "A → B" }],
            table: { title: "MAC jadvali", rows: ["(bo'sh)"] },
          },
          {
            caption: "Learning: switch kadrdagi manba MAC'ni o'qib, jadvalga yozadi — aa:aa Fa0/1 portida.",
            focus: ["sw"],
            table: { title: "MAC jadvali", rows: ["aa:aa → Fa0/1"] },
          },
          {
            caption: "Flooding: B ning MAC'i jadvalda yo'q. Kadr kirgan portdan boshqa barcha portlarga yuboriladi.",
            packets: [
              { path: ["sw", "b"], label: "A → B", tone: "amber" },
              { path: ["sw", "c"], label: "A → B", tone: "amber" },
            ],
            table: { title: "MAC jadvali", rows: ["aa:aa → Fa0/1"] },
          },
          {
            caption: "C kadrni tashlaydi (unga emas). B javob qaytaradi: switch bb:bb ni ham yozib oladi va javobni faqat Fa0/1 ga yuboradi.",
            packets: [{ path: ["b", "sw", "a"], label: "B → A", tone: "green" }],
            table: { title: "MAC jadvali", rows: ["aa:aa → Fa0/1", "bb:bb → Fa0/2"] },
          },
          {
            caption: "Forwarding: endi A → B kadrlari faqat B ga boradi. C hech narsa ko'rmaydi — tarmoq tinch va xavfsizroq.",
            packets: [{ path: ["a", "sw", "b"], label: "A → B" }],
            table: { title: "MAC jadvali", rows: ["aa:aa → Fa0/1", "bb:bb → Fa0/2"] },
          },
        ],
      },
    },
    {
      type: "order",
      title: "Jarayonni tartiblang",
      prompt: "Switch kadrni qayta ishlash tartibini bosib chiqing.",
      items: [
        "Kadr portga keladi",
        "Manba MAC jadvalga yoziladi",
        "Nishon MAC jadvaldan qidiriladi",
        "Topilsa, kadr faqat shu portga yuboriladi",
      ],
    },
    {
      type: "quiz",
      question: "Switch MAC jadvalini qaysi manzil bo'yicha to'ldiradi?",
      options: ["Nishon MAC", "Manba MAC", "IP manzil", "DHCP"],
      answerIndex: 1,
      explanation: "Switch kelgan kadrning manba MAC manzilini va u kelgan portni yozib oladi.",
    },
    {
      type: "learn",
      title: "Flooding: nishon noma'lum bo'lsa",
      body: "Nishon MAC jadvalda bo'lmasa yoki manzil broadcast bo'lsa, switch kadrni kirgan portdan tashqari barcha portlarga yuboradi. Javob qaytganda yangi MAC jadvalga yoziladi va keyingi safar flooding kerak bo'lmaydi.",
    },
    {
      type: "quiz",
      question: "Switch nishon MAC'ni jadvalidan topa olmasa nima qiladi?",
      options: [
        "Kadrni tashlab yuboradi",
        "Kirish portidan tashqari barcha portlarga yuboradi",
        "Routerga yuboradi",
        "Faqat birinchi portga yuboradi",
      ],
      answerIndex: 1,
      explanation: "Noma'lum unicast kadr flooding qilinadi. Shu yo'l bilan javob qaytadi va switch yangi MAC'ni o'rganadi.",
    },
    {
      type: "learn",
      title: "Uzatish usullari va MAC jadvali muddati",
      body: "Switch kadrni ikki usulda uzatishi mumkin. MAC jadvali yozuvlari esa abadiy turmaydi.",
      points: [
        "Store-and-forward — kadrni to'liq qabul qilib, FCS'ni tekshiradi, buzilganini tashlaydi. Zamonaviy switch'larda standart.",
        "Cut-through — manzil MAC o'qilishi bilan uzatishni boshlaydi: kechikish kamroq, lekin buzilgan kadrlar ham o'tadi.",
        "MAC yozuvi faollik bo'lmasa, Cisco switch'larda standart 300 soniyadan keyin o'chadi.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "Store-and-forward", tone: "green" },
          { title: "Cut-through", tone: "amber" },
        ],
        rows: [
          { label: "Qachon uzatadi", values: ["Kadrni to'liq qabul qilib, FCS'ni tekshirgach", "Manzil MAC o'qilishi bilan darhol"] },
          { label: "Buzilgan kadr", values: ["Tashlanadi", "O'tib ketadi"] },
          { label: "Kechikish", values: ["Biroz ko'proq (kadr uzunligiga bog'liq)", "Eng kam"] },
          { label: "Qayerda", values: ["Zamonaviy switch'larda standart", "Juda past kechikish kerak bo'lgan data-markazlarda"] },
        ],
      },
    },
    {
      type: "learn",
      title: "Collision va broadcast domain'larni sanash",
      body: "Klassik intervyu savoli. Qoidalar: switch'ning har bir porti — alohida collision domain; router'ning har bir interfeysi (yoki har VLAN) — alohida broadcast domain. Hub esa hech narsani bo'lmaydi.",
      visual: {
        kind: "flow",
        title: "Router ikki switch'ni ajratadi: ikkita broadcast domain",
        nodes: [
          { id: "r", label: "Router", device: "router", at: [1.5, 0] },
          { id: "sa", label: "Switch A", device: "switch", at: [0.5, 1] },
          { id: "sb", label: "Switch B", device: "switch", at: [2.5, 1] },
          { id: "a1", label: "PC 1", device: "pc", at: [0, 2] },
          { id: "a2", label: "PC 2…5", device: "pc", at: [1, 2] },
          { id: "b1", label: "PC 6", device: "pc", at: [2, 2] },
          { id: "b2", label: "PC 7…10", device: "pc", at: [3, 2] },
        ],
        links: [
          { a: "r", b: "sa" },
          { a: "r", b: "sb" },
          { a: "sa", b: "a1" },
          { a: "sa", b: "a2" },
          { a: "sb", b: "b1" },
          { a: "sb", b: "b2" },
        ],
        zones: [
          { label: "1-broadcast domain", tone: "cyan", from: [0, 1], to: [1, 2] },
          { label: "2-broadcast domain", tone: "green", from: [2, 1], to: [3, 2] },
        ],
        frames: [
          {
            caption: "PC 1 broadcast yubordi. Switch A uni o'z domenidagi hammaga — boshqa PC'larga va routerga tarqatadi. Router uni ikkinchi interfeysga o'tkazmaydi.",
            packets: [
              { path: ["a1", "sa", "a2"], label: "Broadcast", tone: "amber" },
              { path: ["a1", "sa", "r"], label: "Broadcast", tone: "amber", drop: true },
            ],
          },
          {
            caption: "B tomondagi broadcast ham faqat o'z domenida qoladi. Har router interfeysi — alohida broadcast domain.",
            packets: [
              { path: ["b1", "sb", "b2"], label: "Broadcast", tone: "amber" },
              { path: ["b1", "sb", "r"], label: "Broadcast", tone: "amber", drop: true },
            ],
          },
          {
            caption: "Collision domain esa har bir switch porti: har kanal alohida, shuning uchun PC 1 va PC 2 bir vaqtda yuborsa ham to'qnashmaydi. Endi o'zingiz sanang.",
            packets: [
              { path: ["a1", "sa"], label: "Kadr" },
              { path: ["a2", "sa"], label: "Kadr", tone: "violet" },
            ],
          },
        ],
      },
    },
    {
      type: "input",
      question: "Rasmdagi tarmoqda (VLAN'siz) nechta broadcast domain bor?",
      answers: ["2"],
      hint: "Router har interfeysida broadcast'ni to'xtatadi.",
      explanation: "Router ikki interfeysi — ikki broadcast domain: har switch o'z domenida.",
      placeholder: "Son",
    },
    {
      type: "input",
      question: "Shu tarmoqda nechta collision domain bor? (10 ta PC kanali + switch–router kanallari)",
      answers: ["12"],
      hint: "Har switch–qurilma kanali alohida collision domain.",
      explanation: "10 ta PC kanali + 2 ta router–switch kanali = 12.",
      placeholder: "Son",
    },
    {
      type: "learn",
      title: "VLAN: bitta switch, bir nechta tarmoq",
      body: "VLAN bitta fizik switchni mantiqiy tarmoqlarga bo'ladi. Masalan, buxgalteriya va mehmonlar bir switchga ulangan bo'lsa-da, bir-birini ko'rmaydi. Broadcast domain'ni faqat router yoki VLAN ajratadi. Batafsil 2-bosqichda.",
      visual: {
        kind: "flow",
        title: "Bitta switch'da ikki VLAN: buxgalteriya va mehmonlar",
        nodes: [
          { id: "sw", label: "Switch", device: "switch", at: [1.5, 0] },
          { id: "a1", label: "Buxgalter 1", device: "pc", at: [0, 1] },
          { id: "a2", label: "Buxgalter 2", device: "pc", at: [1, 1] },
          { id: "g1", label: "Mehmon 1", device: "laptop", at: [2, 1] },
          { id: "g2", label: "Mehmon 2", device: "laptop", at: [3, 1] },
        ],
        links: [
          { a: "sw", b: "a1" },
          { a: "sw", b: "a2" },
          { a: "sw", b: "g1" },
          { a: "sw", b: "g2" },
        ],
        zones: [
          { label: "VLAN 10", tone: "cyan", from: [0, 1], to: [1, 1] },
          { label: "VLAN 20", tone: "amber", from: [2, 1], to: [3, 1] },
        ],
        frames: [
          {
            caption: "Buxgalter 1 broadcast yubordi (masalan, ARP so'rovi).",
            packets: [{ path: ["a1", "sw"], label: "Broadcast", tone: "amber" }],
          },
          {
            caption: "Switch uni faqat VLAN 10 portlariga tarqatadi. Mehmonlar bu kadrni umuman ko'rmaydi.",
            packets: [{ path: ["sw", "a2"], label: "Broadcast", tone: "amber" }],
          },
          {
            caption: "Mehmon kompyuter buxgalteriyaga to'g'ridan-to'g'ri yeta olmaydi: VLAN'lar orasida faqat router (yoki L3 switch) yo'l ochadi.",
            packets: [{ path: ["g1", "sw"], label: "→ Buxgalter", drop: true }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "VLAN nima uchun kerak?",
      options: [
        "Switchni mantiqiy tarmoqlarga bo'lish uchun",
        "Kabelni uzaytirish uchun",
        "Internet tezligini oshirish uchun",
        "IP manzillarni shifrlash uchun",
      ],
      answerIndex: 0,
      explanation: "VLAN bitta fizik switchda alohida mantiqiy tarmoqlar yaratadi va ular o'zaro ajratiladi.",
    },
    {
      type: "lab",
      title: "Packet Tracer: birinchi tarmoq",
      tasks: [
        "Packet Tracer'ni oching. 2 ta PC va 1 ta Switch qo'ying.",
        "Ularni Copper Straight-Through kabel bilan ulang.",
        "PC0 ga 192.168.1.10, PC1 ga 192.168.1.11 bering (maska 255.255.255.0). Desktop → IP Configuration.",
        "PC0 Command Prompt'da ping 192.168.1.11 ni bajaring.",
        "Switch CLI'ga o'ting va MAC jadvalini ko'ring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "enable", note: "Switch'da imtiyozli rejimga o'tadi. Qatorning oxiri > dan # ga o'zgaradi; show buyruqlari shu rejimda ishlaydi." },
          { command: "show mac address-table", note: "Switch o'rgangan MAC manzillar jadvalini ko'rsatadi: qaysi MAC qaysi portda." },
        ],
      },
      expected: "Ping muvaffaqiyatli. Switch MAC jadvalida ikkala PC ning MAC manzillari va ularning portlari ko'rinadi.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: switch jadvali",
      prompt: "Cisco switch'da MAC jadvalini ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "show mac address-table", os: "Cisco switch" },
      ],
      reps: 3,
    },
    {
      type: "practice",
      title: "Switch jadvalini qog'ozda to'ldiring",
      instructions: [
        "4 portli switch va 4 PC (A, B, C, D) chizing, har biriga port raqami bering.",
        "Bo'sh MAC jadvali chizing. Kadrlarni ketma-ket «yuboring»: A → B, B → A, C → A.",
        "Har kadrdan keyin jadvalga nima yozilishini va flooding bo'lgan-bo'lmaganini belgilang.",
      ],
    },
  ],
};
