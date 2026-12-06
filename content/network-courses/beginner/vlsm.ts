import type { Lesson } from "../types";

export const vlsm: Lesson = {
  id: "vlsm",
  title: "VLSM va manzillash rejasi",
  summary: "Bitta manzil blokidan turli o'lchamdagi subnetlar: talabdan reja tuzish, chegaralarga moslash va jamlash (summarization).",
  estimatedMinutes: 75,
  goals: [
    "Hostlar soniga qarab eng mos prefiksni tanlaysiz",
    "VLSM bilan manzillash rejasini to'qnashuvsiz tuzasiz",
    "Ketma-ket tarmoqlarni bitta yozuvga jamlaysiz",
  ],
  requires: "Daftar va qalam",
  recap: [
    "Prefiks tanlash: 2^(host bitlari) − 2 ≥ kerakli hostlar soni.",
    "Rejani eng katta subnetdan boshlang; har subnet o'z blok o'lchamiga karrali manzildan boshlanadi.",
    "Jamlash: ketma-ket, chegarada turgan tarmoqlar bitta qisqaroq prefiksga birlashadi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Nega hamma subnet bir xil emas?",
      body: "Agar har bo'limga /24 bersak, 2 ta qurilmali router kanali uchun ham 254 manzil isrof bo'ladi. VLSM (o'zgaruvchan uzunlikdagi maska) har subnetga kerakli o'lchamni beradi: katta bo'limga katta, kanalga kichik.",
    },
    {
      type: "learn",
      title: "Prefiksni tanlash",
      body: "Host bitlari sonini shunday tanlang-ki, 2^n − 2 kerakli hostlar sonidan kam bo'lmasin. Kelajakdagi o'sish uchun biroz zaxira qoldirish amaliyotda odat.",
      terminal: [
        "Hostlar   Prefiks   Sig'imi",
        "2         /30       2",
        "6         /29       6",
        "14        /28       14",
        "30        /27       30",
        "62        /26       62",
        "126       /25       126",
        "254       /24       254",
      ],
    },
    {
      type: "input",
      question: "60 ta host uchun eng kichik (eng tejamli) prefiks qaysi?",
      answers: ["/26", "26"],
      hint: "/26 da 62 ta host bor, /27 da 30 ta.",
      explanation: "/27 (30) yetmaydi, /26 (62) yetadi.",
      placeholder: "Masalan: /27",
    },
    {
      type: "input",
      question: "200 ta host uchun eng kichik prefiks qaysi?",
      answers: ["/24", "24"],
      hint: "/25 da 126 ta host.",
      explanation: "/25 (126) yetmaydi, /24 (254) yetadi.",
      placeholder: "Masalan: /27",
    },
    {
      type: "learn",
      title: "Ishlangan misol",
      body: "Blok: 192.168.10.0/24. Talab: Savdo — 100 host, Kadrlar — 50, IT — 20, ikkita router kanali (har biri 2 host). Eng kattasidan boshlab, ketma-ket joylashtiramiz.",
      terminal: [
        "Savdo   100 → /25  192.168.10.0   – .127",
        "Kadrlar  50 → /26  192.168.10.128 – .191",
        "IT       20 → /27  192.168.10.192 – .223",
        "Kanal 1   2 → /30  192.168.10.224 – .227",
        "Kanal 2   2 → /30  192.168.10.228 – .231",
        "Bo'sh: 192.168.10.232 dan .255 gacha",
      ],
      visual: {
        kind: "encap",
        frames: [
          {
            label: "1-qadam · Savdo /25",
            caption: "Eng kattasidan boshlaymiz: Savdo 100 host → /25 (126 host): 192.168.10.0 – .127.",
            blocks: [
              { id: "savdo", text: "Savdo /25", tone: "cyan", size: 5 },
              { id: "free", text: "bo'sh", tone: "muted", size: 5 },
            ],
          },
          {
            label: "2-qadam · Kadrlar /26",
            caption: "Kadrlar 50 host → /26 (62 host). Keyingi bo'sh joydan: .128 – .191.",
            blocks: [
              { id: "savdo", text: "Savdo /25", tone: "cyan", size: 5 },
              { id: "kadr", text: "Kadrlar /26", tone: "green", size: 3.4 },
              { id: "free", text: "bo'sh", tone: "muted", size: 1.6 },
            ],
          },
          {
            label: "3-qadam · IT /27",
            caption: "IT 20 host → /27 (30 host): .192 – .223.",
            blocks: [
              { id: "savdo", text: "Savdo /25", tone: "cyan", size: 5 },
              { id: "kadr", text: "Kadrlar /26", tone: "green", size: 3.4 },
              { id: "it", text: "IT /27", tone: "violet", size: 2.4 },
              { id: "free", text: "bo'sh", tone: "muted", size: 1.4 },
            ],
          },
          {
            label: "4-qadam · Kanallar /30",
            caption: "Ikki router kanali, har biri /30 (2 host): .224 – .227 (K1) va .228 – .231 (K2). Qolgan .232 – .255 kelajak uchun bo'sh.",
            blocks: [
              { id: "savdo", text: "Savdo /25", tone: "cyan", size: 5 },
              { id: "kadr", text: "Kadrlar /26", tone: "green", size: 3.4 },
              { id: "it", text: "IT /27", tone: "violet", size: 2.4 },
              { id: "k1", text: "K1", tone: "amber", size: 1.1 },
              { id: "k2", text: "K2", tone: "amber", size: 1.1 },
              { id: "free", text: "bo'sh", tone: "muted", size: 1.3 },
            ],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Chegara qoidasi",
      body: "Har subnet o'z blok o'lchamiga karrali manzildan boshlanishi shart. /26 (64) faqat .0, .64, .128, .192 dan boshlanadi; /27 (32) — .0, .32, .64, ... Eng kattasidan boshlash bu qoidani avtomatik bajaradi va to'qnashuvlarning oldini oladi.",
    },
    {
      type: "quiz",
      question: "Qaysi yozuv noto'g'ri (subnet chegarasiga mos emas)?",
      options: ["192.168.1.64/26", "192.168.1.96/26", "192.168.1.128/25", "192.168.1.160/27"],
      answerIndex: 1,
      explanation: "/26 bloki 64 ta manzil: chegaralar .0, .64, .128, .192. 96 ulardan biri emas — 192.168.1.96 aslida 192.168.1.64/26 ichidagi host manzili. 160 esa 32 ga karrali, shuning uchun .160/27 to'g'ri.",
    },
    {
      type: "learn",
      title: "Mashq: o'zingiz tuzing",
      body: "Blok: 172.16.0.0/24. Talab: A bo'limi — 50 host, B — 25 host, C — 10 host, router kanali — 2 host. Eng kattasidan boshlab joylashtiring va keyingi savollarga javob bering.",
    },
    {
      type: "input",
      question: "B bo'limi (25 host) uchun subnet manzili qanday? (A birinchi joylashgan)",
      answers: ["172.16.0.64", "172.16.0.64/27"],
      hint: "A: 50 host → /26 → 172.16.0.0–.63. B undan keyin keladi.",
      explanation: "A = 172.16.0.0/26, B = 172.16.0.64/27 (25 host uchun /27 — 30 ta).",
      placeholder: "Manzil",
    },
    {
      type: "input",
      question: "C bo'limining (10 host) broadcast manzili qanday?",
      answers: ["172.16.0.111"],
      hint: "B: .64–.95. C: 10 host → /28 (16 ta manzil).",
      explanation: "C = 172.16.0.96/28: .96–.111, broadcast 172.16.0.111.",
      placeholder: "Manzil",
    },
    {
      type: "input",
      question: "Router kanali uchun subnet manzili qanday?",
      answers: ["172.16.0.112", "172.16.0.112/30"],
      hint: "C .111 da tugaydi. Kanal — /30.",
      explanation: "Kanal = 172.16.0.112/30: hostlar .113 va .114.",
      placeholder: "Manzil",
    },
    {
      type: "learn",
      title: "Jamlash (summarization)",
      body: "Router'lar bir nechta ketma-ket tarmoqni bitta yozuv bilan e'lon qilishi mumkin — marshrut jadvali kichrayadi. Shart: tarmoqlar soni 2 ning darajasi va boshlanishi shu blokka karrali bo'lishi kerak.",
      terminal: ["192.168.0.0/24 + 192.168.1.0/24  →  192.168.0.0/23", "10.1.4.0/24 ... 10.1.7.0/24 (4 ta) →  10.1.4.0/22"],
      visual: {
        kind: "flow",
        title: "To'rtta tarmoq bitta jamlangan marshrut bilan e'lon qilinadi",
        nodes: [
          { id: "r1", label: "R1", device: "router", at: [0, 0], sub: "10.1.4–7.0/24" },
          { id: "r2", label: "R2", device: "router", at: [2, 0] },
        ],
        links: [{ a: "r1", b: "r2", medium: "serial" }],
        frames: [
          {
            caption: "R1 ortida 4 ta ketma-ket tarmoq bor: 10.1.4.0/24 dan 10.1.7.0/24 gacha.",
            focus: ["r1"],
            table: { title: "R1 ortidagi tarmoqlar", rows: ["10.1.4.0/24", "10.1.5.0/24", "10.1.6.0/24", "10.1.7.0/24"] },
          },
          {
            caption: "Jamlashsiz R1 qo'shnisiga 4 ta alohida yozuv e'lon qiladi.",
            packets: [{ path: ["r1", "r2"], label: "4 ta marshrut" }],
            table: {
              title: "R2 marshrut jadvali",
              rows: ["10.1.4.0/24 → R1", "10.1.5.0/24 → R1", "10.1.6.0/24 → R1", "10.1.7.0/24 → R1"],
            },
          },
          {
            caption: "Jamlash bilan bitta yozuv yetadi: 10.1.4.0/22 to'rttala tarmoqni qamraydi (soni 4 = 2², boshlanishi 4 ga karrali).",
            packets: [{ path: ["r1", "r2"], label: "10.1.4.0/22", tone: "green" }],
            table: { title: "R2 marshrut jadvali", rows: ["10.1.4.0/22 → R1"] },
          },
        ],
      },
    },
    {
      type: "input",
      question: "172.16.8.0/24, 172.16.9.0/24, 172.16.10.0/24 va 172.16.11.0/24 ni bitta yozuvga jamlang.",
      answers: ["172.16.8.0/22"],
      hint: "4 ta tarmoq = 2^2 → prefiks 24 − 2. 8 soni 4 ga karrali.",
      explanation: "4 ta /24 → /22. 8 to'rtga bo'linadi, demak 172.16.8.0/22 (8–11).",
      placeholder: "Masalan: 10.0.0.0/22",
    },
    {
      type: "trainer",
      title: "Subnetting trenajyori",
      prompt: "VLSM'ning asosi — tez va xatosiz subnetting. Ketma-ket 8 ta to'g'ri javob bering.",
      kind: "subnet",
      goal: 8,
    },
    {
      type: "practice",
      title: "O'z ofisingiz uchun reja",
      instructions: [
        "10.0.0.0/22 blokidan foydalanib, 5 bo'limli ofis uchun reja tuzing (har bo'lim uchun hostlar sonini o'zingiz belgilang).",
        "Jadval: bo'lim, hostlar, prefiks, tarmoq, gateway, broadcast.",
        "Router kanallarini va o'sish uchun zaxirani qo'shing; to'qnashuv yo'qligini tekshiring.",
      ],
    },
  ],
};
