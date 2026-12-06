import type { Lesson } from "../types";

export const osiTcpip: Lesson = {
  id: "osi-tcpip",
  title: "OSI va TCP/IP modellari",
  summary: "Tarmoqni qatlamlarga bo'lib o'ylash. Muammoni qaysi qatlamda qidirishni o'rganasiz.",
  estimatedMinutes: 45,
  goals: [
    "OSI ning 7 qatlamini tartib bilan sanab bera olasiz",
    "Switch va router qaysi qatlamda ishlashini bilasiz",
    "Encapsulation nima ekanini tushuntirib bera olasiz",
  ],
  requires: "Ixtiyoriy mashq uchun Wireshark (wireshark.org)",
  recap: [
    "OSI — 7 qatlam; pastdan yuqoriga: Physical, Data Link, Network, Transport, Session, Presentation, Application.",
    "Switch — 2-qatlam, router — 3-qatlam.",
    "Encapsulation: har qatlam ma'lumotga o'z sarlavhasini qo'shadi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Nega qatlamlar kerak?",
      body: "Tarmoqdagi jarayon murakkab. Uni sodda bo'laklarga ajratish uchun OSI modeli o'ylab topilgan: har qatlam faqat o'z vazifasini bajaradi va boshqasiga xalaqit bermaydi. Bu xuddi pochta kabi: xat yozuvchi yo'lni bilmaydi, pochtachi xat mazmunini bilmaydi.",
    },
    {
      type: "learn",
      title: "OSI ning 7 qatlami",
      body: "Yuqoridan pastga qarab o'qing. Eng yuqorida siz ko'radigan dasturlar, eng pastda kabel.",
      visual: {
        kind: "stack",
        layers: [
          { label: "7 · Application", note: "Brauzer, pochta" },
          { label: "6 · Presentation", note: "Format, shifrlash" },
          { label: "5 · Session", note: "Seans boshqaruvi" },
          { label: "4 · Transport", note: "TCP / UDP, portlar", accent: true },
          { label: "3 · Network", note: "IP manzil, router", accent: true },
          { label: "2 · Data Link", note: "MAC manzil, switch", accent: true },
          { label: "1 · Physical", note: "Kabel, signal" },
        ],
      },
    },
    {
      type: "learn",
      title: "Qatlamlarni eslab qolish usuli",
      body: "Pastdan yuqoriga inglizcha ibora yordam beradi: «Please Do Not Throw Sausage Pizza Away».",
      points: [
        "Please — Physical (1)",
        "Do — Data Link (2)",
        "Not — Network (3)",
        "Throw — Transport (4)",
        "Sausage — Session (5)",
        "Pizza — Presentation (6)",
        "Away — Application (7)",
      ],
    },
    {
      type: "order",
      title: "Qatlamlarni tartiblang",
      prompt: "Qatlamlarni pastdan yuqoriga (1 dan 7 gacha) bosish tartibida tering.",
      items: ["Physical", "Data Link", "Network", "Transport", "Session", "Presentation", "Application"],
    },
    {
      type: "quiz",
      question: "Router OSI ning qaysi qatlamida ishlaydi?",
      options: ["1 · Physical", "2 · Data Link", "3 · Network", "7 · Application"],
      answerIndex: 2,
      explanation: "Router IP manzillar bo'yicha qaror qiladi, IP esa Network (3) qatlamiga tegishli.",
    },
    {
      type: "quiz",
      question: "Switch asosan qaysi qatlamda ishlaydi?",
      options: ["1 · Physical", "2 · Data Link", "3 · Network", "4 · Transport"],
      answerIndex: 1,
      explanation: "Switch MAC manzillar bilan ishlaydi, MAC esa Data Link (2) qatlamiga tegishli.",
    },
    {
      type: "learn",
      title: "TCP/IP: amaldagi 4 qatlam",
      body: "Amalda OSI emas, soddaroq TCP/IP modeli ishlatiladi. U OSI qatlamlarini 4 ta guruhga birlashtiradi.",
      visual: {
        kind: "stack",
        layers: [
          { label: "Application", note: "OSI 5–7" },
          { label: "Transport", note: "OSI 4 · TCP, UDP", accent: true },
          { label: "Internet", note: "OSI 3 · IP", accent: true },
          { label: "Network Access", note: "OSI 1–2" },
        ],
      },
    },
    {
      type: "learn",
      title: "Encapsulation: «konvert ichida konvert»",
      body: "Ma'lumot yuborilganda har qatlam unga o'z sarlavhasini (header) qo'shadi, ya'ni uni o'z konvertiga soladi. Qabul qiluvchi tomonda konvertlar ketma-ket ochiladi.",
      visual: {
        kind: "encap",
        frames: [
          {
            label: "7–5 · Ilova · Ma'lumot",
            caption: "Brauzer sahifa so'rovini yozdi. Hozircha bu oddiy ma'lumot: hech qanday manzil yo'q.",
            blocks: [{ id: "data", text: "Ma'lumot", tone: "green", size: 3 }],
          },
          {
            label: "4 · Transport · Segment",
            caption: "Transport qatlami TCP sarlavhasini qo'shdi: qaysi dasturga borishi (port 443) va tartib raqami yozildi.",
            blocks: [
              { id: "tcp", text: "TCP", tone: "violet", size: 1.2 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 3 },
            ],
          },
          {
            label: "3 · Tarmoq · Paket",
            caption: "Tarmoq qatlami IP sarlavhasini qo'shdi: manba va manzil IP. Endi paket qaysi kompyuterga borishini biladi.",
            blocks: [
              { id: "ip", text: "IP", tone: "cyan", size: 1.2 },
              { id: "tcp", text: "TCP", tone: "violet", size: 1.2 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 3 },
            ],
          },
          {
            label: "2 · Kanal · Kadr",
            caption: "Kanal qatlami MAC manzillarni oldiga, xato tekshiruvi FCS'ni esa oxiriga qo'shdi. Bu — kadr.",
            blocks: [
              { id: "eth", text: "Ethernet", tone: "blue", size: 1.4 },
              { id: "ip", text: "IP", tone: "cyan", size: 1.2 },
              { id: "tcp", text: "TCP", tone: "violet", size: 1.2 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 3 },
              { id: "fcs", text: "FCS", tone: "blue", size: 1 },
            ],
          },
          {
            label: "1 · Fizik · Bitlar",
            caption: "Fizik qatlam butun kadrni bitlarga aylantirib, kabel yoki radio to'lqin orqali yubordi.",
            blocks: [{ id: "bits", text: "1011 0010 0110 1101 0001 …", tone: "amber", size: 8 }],
          },
          {
            label: "Qabul qiluvchi",
            caption: "Qabul qiluvchi tomonda konvertlar teskari tartibda ochiladi: bitlar → kadr → paket → segment → ma'lumot.",
            blocks: [{ id: "data", text: "Ma'lumot", tone: "green", size: 3 }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Yuboruvchi tomonda har qatlam sarlavha qo'shishi qanday ataladi?",
      options: ["Decapsulation", "Encapsulation", "Routing", "Fragmentation"],
      answerIndex: 1,
      explanation: "Encapsulation — sarlavha qo'shish. Qabul qiluvchida teskari jarayon (decapsulation) bo'ladi.",
    },
    {
      type: "input",
      question: "Kabel uzilib qoldi. Muammo OSI ning nechanchi qatlamida?",
      answers: ["1"],
      hint: "Kabel va signal — eng quyi qatlam.",
      explanation: "Kabel — Physical (1) qatlam. Diagnostika odatda shu qatlamdan boshlanadi.",
      placeholder: "Raqamni yozing",
    },
    {
      type: "learn",
      title: "Har qatlam: PDU, qurilma, protokol",
      body: "Diagnostikada «bu qaysi qatlam muammosi?» degan savolga tez javob berish uchun shu jadvalni yod oling.",
      terminal: [
        "Qatlam        PDU       Qurilma            Misollar",
        "7-5 Ilova     Ma'lumot  Server, firewall   HTTP, DNS, SSH",
        "4 Transport   Segment   —                  TCP, UDP",
        "3 Network     Paket     Router, L3 switch  IPv4, IPv6, ICMP",
        "2 Data Link   Kadr      Switch             Ethernet, ARP*, Wi-Fi",
        "1 Physical    Bit       Kabel, hub         UTP, optika, radio",
        "* ARP 2- va 3-qatlam orasida ishlaydi",
      ],
    },
    {
      type: "quiz",
      question: "Network (3-) qatlamidagi ma'lumot birligi qanday ataladi?",
      options: ["Kadr", "Segment", "Paket", "Bit"],
      answerIndex: 2,
      explanation: "3-qatlam — paket, 4 — segment, 2 — kadr, 1 — bit.",
    },
    {
      type: "quiz",
      question: "Foydalanuvchi saytga kira olmayapti, lekin shu saytning IP manziliga ping ishlaydi. Muammo qaysi qatlamda bo'lishi ehtimoli yuqori?",
      options: ["1 · Physical", "2 · Data Link", "3 · Network", "7 · Application (DNS yoki veb-xizmat)"],
      answerIndex: 3,
      explanation: "3-qatlam aloqasi bor (ping ishlayapti). Muammo yuqori qatlamda: DNS, brauzer, proxy yoki saytning o'zi.",
    },
    {
      type: "practice",
      title: "Qatlamlarni yodlang",
      instructions: [
        "7 qatlamni pastdan yuqoriga baland ovozda ayting, so'ng yuqoridan pastga.",
        "Bo'sh qog'ozga jadvalni yodingizdan chizing va har qatlam yoniga misol yozing.",
        "Xatosiz bajara olguningizcha takrorlang.",
      ],
      seconds: 90,
    },
    {
      type: "lab",
      title: "Paketni ushlab ko'ring (ixtiyoriy)",
      tasks: [
        "wireshark.org saytidan Wireshark'ni o'rnating va tarmoq interfeysingizni tanlab yozuvni boshlang.",
        "Boshqa oynada ping 8.8.8.8 ni ishga tushiring. Wireshark filtriga icmp yozing.",
        "Birinchi paketni oching: Ethernet (2-qatlam), Internet Protocol (3-qatlam) va ICMP bo'limlarini toping.",
      ],
      expected: "Bitta ping paketida bir nechta qatlam sarlavhalari ketma-ket joylashgani ko'rinadi.",
    },
  ],
};
