import type { Lesson } from "../types";

export const qosBasics: Lesson = {
  id: "qos-basics",
  title: "QoS asoslari",
  summary: "Kanal tiqilganda ovoz va video nega buziladi va QoS qanday yordam beradi: tasniflash, belgilash, navbatlar, policing va shaping.",
  estimatedMinutes: 50,
  goals: [
    "Ovoz va video uchun kechikish, jitter va yo'qotish talablarini bilasiz",
    "DSCP/CoS belgilash va ishonch chegarasini tushuntirasiz",
    "LLQ, policing va shaping farqini bilasiz va oddiy siyosatni o'qiysiz",
  ],
  requires: "1-bosqich: Ethernet va IPv4 sarlavhasi darsi",
  recap: [
    "QoS tezlik qo'shmaydi — tiqilishda kimni birinchi o'tkazishni hal qiladi.",
    "Ovoz: DSCP EF (46), LLQ (ustuvor navbat). Belgilash ishonch chegarasida (telefon/access switch) qilinadi.",
    "Policing ortiqchasini tashlaydi (yoki qayta belgilaydi), shaping navbatda ushlab, kechiktiradi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Muammo: tiqilish",
      body: "100 Mbit/s kanalga bir vaqtda katta fayl yuklanmoqda va video qo'ng'iroq ketmoqda. Router'ning chiqish navbati to'ladi: paketlar kutadi yoki tashlanadi. Fayl uchun bu sezilmaydi (TCP qayta yuboradi), ovoz esa uziladi va robotdek eshitiladi.",
      visual: {
        kind: "flow",
        title: "Navbat to'lganda ovoz paketlari yo'qoladi",
        nodes: [
          { id: "file", label: "Fayl yuklash", device: "pc", at: [0, 0] },
          { id: "call", label: "Video qo'ng'iroq", device: "laptop", at: [0, 1] },
          { id: "r1", label: "Router", device: "router", at: [1, 0.5] },
          { id: "wan", label: "100 Mbit/s kanal", device: "cloud", at: [2, 0.5] },
        ],
        links: [
          { a: "file", b: "r1" },
          { a: "call", b: "r1" },
          { a: "r1", b: "wan" },
        ],
        frames: [
          {
            caption: "Katta fayl yuklanmoqda va bir vaqtda video qo'ng'iroq ketmoqda. Ikkalasi bitta chiqish kanalini bo'lishadi.",
            packets: [
              { path: ["file", "r1"], label: "Fayl" },
              { path: ["call", "r1"], label: "Ovoz", tone: "violet" },
            ],
            table: { title: "Chiqish navbati", rows: ["■■■■■■■□  deyarli to'la"] },
          },
          {
            caption: "Navbat to'ldi: yangi kelgan paketlar tashlanadi — ular orasida ovoz paketi ham.",
            packets: [
              { path: ["r1", "wan"], label: "Fayl" },
              { path: ["call", "r1"], label: "Ovoz", tone: "violet", drop: true },
            ],
            table: { title: "Chiqish navbati", rows: ["■■■■■■■■  to'la — tashlanmoqda"] },
          },
          {
            caption: "Fayl uchun bu sezilmaydi — TCP qayta yuboradi. Ovoz esa uziladi va robotdek eshitiladi. QoS aynan shuni hal qiladi.",
            packets: [{ path: ["file", "r1", "wan"], label: "Fayl (qayta)", tone: "green" }],
            table: { title: "Chiqish navbati", rows: ["■■■■■■■■  to'la — tashlanmoqda"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Real vaqt trafigi talablari",
      body: "Ovoz uchun keng tarqalgan mo'ljallar (Cisco va ITU tavsiyalari asosida):",
      points: ["Bir tomonlama kechikish — 150 ms dan kam.", "Jitter — 30 ms dan kam.", "Paket yo'qotish — 1% dan kam.", "Video ham shunga yaqin talab qiladi, lekin ko'proq o'tkazuvchanlik oladi."],
    },
    {
      type: "learn",
      title: "QoS vositalari",
      body: "QoS bir necha qismdan iborat, ular zanjir bo'lib ishlaydi.",
      visual: {
        kind: "timeline",
        stages: [
          { label: "Tasniflash", duration: "classification", tone: "muted", note: "Bu qanday trafik? Ovoz, video, veb yoki fayl." },
          { label: "Belgilash", duration: "marking", tone: "cyan", note: "Sarlavhaga DSCP yoki CoS yoziladi — keyingi qurilmalar faqat belgiga qaraydi." },
          { label: "Navbatlar", duration: "queuing", tone: "violet", note: "Ovoz — ustuvor navbat (LLQ), qolganlar — kafolatlangan ulush bo'yicha." },
          { label: "Policing / shaping", tone: "amber", note: "Tezlikni cheklash: ortiqchasini tashlash yoki navbatda kutdirish." },
          { label: "Tiqilishdan qochish", duration: "WRED", tone: "green", note: "Navbat to'lmasdan oldin ba'zi TCP paketlarni erta tashlash — oqimlar o'zi sekinlashadi." },
        ],
      },
    },
    {
      type: "learn",
      title: "Belgilash: DSCP va CoS",
      body: "Trafik bir marta tasniflanib belgilanadi, keyingi qurilmalar esa faqat belgiga qaraydi.",
      points: [
        "DSCP — IPv4 sarlavhasidagi 6 bit (0–63). Ovoz uchun EF = 46; AF sinflari — biznes ilovalari uchun.",
        "CoS — 802.1Q tegidagi 3 bit (0–7), faqat trunk'da. Ovoz uchun odatda CoS 5.",
        "Ishonch chegarasi (trust boundary) — belgiga ishonila boshlanadigan joy: odatda IP telefon yoki access switch porti. Foydalanuvchi kompyuteri qo'ygan belgiga ishonilmaydi.",
      ],
    },
    {
      type: "input",
      question: "Ovoz trafigi uchun standart DSCP qiymati (EF) o'nlikda nechaga teng?",
      answers: ["46"],
      hint: "EF — Expedited Forwarding.",
      explanation: "EF = 46 (ikkilikda 101110).",
      placeholder: "Son",
    },
    {
      type: "quiz",
      question: "Nega foydalanuvchi kompyuteridan kelgan DSCP belgisiga ishonilmaydi?",
      options: [
        "Kompyuter DSCP qo'ya olmaydi",
        "Har kim o'z trafigini EF deb belgilab, ustuvorlikni egallab olishi mumkin",
        "DSCP faqat Wi-Fi'da ishlaydi",
        "Bu IOS cheklovi",
      ],
      answerIndex: 1,
      explanation: "Shuning uchun ishonch chegarasi telefon yoki access switch'da: belgini tarmoq o'zi qo'yadi yoki tekshiradi.",
    },
    {
      type: "learn",
      title: "Navbatlar va LLQ",
      body: "CBWFQ har trafik sinfiga kanaldan kafolatlangan ulush beradi. LLQ unga bitta qat'iy ustuvor navbat qo'shadi: ovoz paketlari har doim birinchi chiqadi, lekin bu navbatga cheklov qo'yiladi — u boshqa trafikni butunlay «yeb qo'ymasligi» uchun.",
      visual: {
        kind: "flow",
        title: "LLQ: ovoz paketlari navbatsiz birinchi chiqadi",
        nodes: [
          { id: "file", label: "Fayl", device: "pc", at: [0, 0] },
          { id: "voice", label: "Ovoz", device: "ipphone", at: [0, 1] },
          { id: "web", label: "Veb", device: "laptop", at: [0, 2] },
          { id: "r1", label: "Router · LLQ", device: "router", at: [1, 1] },
          { id: "wan", label: "WAN", device: "cloud", at: [2, 1] },
        ],
        links: [
          { a: "file", b: "r1" },
          { a: "voice", b: "r1" },
          { a: "web", b: "r1" },
          { a: "r1", b: "wan" },
        ],
        frames: [
          {
            caption: "Uch xil trafik bir vaqtda routerga keldi.",
            packets: [
              { path: ["file", "r1"], label: "Fayl" },
              { path: ["voice", "r1"], label: "Ovoz", tone: "violet" },
              { path: ["web", "r1"], label: "Veb", tone: "green" },
            ],
          },
          {
            caption: "Ovoz qat'iy ustuvor navbatda — har doim birinchi chiqadi. Keyin qolgan sinflar o'z kafolatlangan ulushi bo'yicha.",
            packets: [
              { path: ["r1", "wan"], label: "Ovoz", tone: "violet" },
              { path: ["r1", "wan"], label: "Veb", tone: "green", then: true },
              { path: ["r1", "wan"], label: "Fayl", then: true },
            ],
          },
          {
            caption: "Ustuvor navbatga cheklov (masalan, kanalning 30%) qo'yiladi — aks holda ovoz boshqa trafikni butunlay «yeb qo'yishi» mumkin.",
            focus: ["r1"],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Policing va shaping",
      body: "Ikkalasi ham tezlikni cheklaydi, lekin ortiqcha trafik bilan har xil munosabatda bo'ladi.",
      points: [
        "Policing — chegaradan oshgan paketlarni darhol tashlaydi yoki pastroq belgi bilan qayta belgilaydi. Kechikish qo'shmaydi. Provayderlar mijoz trafigini shunday cheklaydi.",
        "Shaping — ortiqcha paketlarni navbatda ushlab, keyinroq yuboradi. Tashlash kamroq, lekin kechikish qo'shiladi. Mijoz provayder tezligiga moslash uchun ishlatadi.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "Policing", tone: "red" },
          { title: "Shaping", tone: "green" },
        ],
        rows: [
          { label: "Ortiqcha trafik", values: ["Darhol tashlanadi yoki pastroq belgi oladi", "Navbatda ushlanib, keyinroq yuboriladi"] },
          { label: "Kechikish", values: ["Qo'shmaydi", "Qo'shadi"] },
          { label: "Tashlash", values: ["Ko'p", "Kam"] },
          { label: "Kim ishlatadi", values: ["Provayder mijoz trafigini cheklash uchun", "Mijoz provayder tezligiga moslash uchun"] },
        ],
      },
    },
    {
      type: "quiz",
      question: "Provayder shartnomasi 50 Mbit/s, port esa 1 Gbit/s. Provayder ortiqchasini tashlamasligi uchun mijoz router'ida nima qilinadi?",
      options: ["Policing", "Shaping", "NAT", "WRED o'chiriladi"],
      answerIndex: 1,
      explanation: "Shaping trafikni 50 Mbit/s ga silliq moslaydi: provayder policer'i tashlaydigan ortiqcha bo'lmaydi.",
    },
    {
      type: "cli",
      title: "Oddiy LLQ siyosati (MQC)",
      scenario: "Filial router'ining WAN interfeysi (Gi0/1) tiqilmoqda. DSCP EF bilan belgilangan ovozga kanalning 30% igacha ustuvorlik bering.",
      lines: [
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)#." },
        { prompt: "R1(config)#", task: "VOICE nomli class-map yarating (istalgan shart mos kelsa).", accept: ["class-map match-any VOICE"], explain: "(config-cmap)# — trafik sinfi." },
        { prompt: "R1(config-cmap)#", task: "Sinfga DSCP EF bilan belgilangan paketlar kirsin.", accept: ["match dscp ef"], explain: "Tasniflash: ovoz paketlari shu sinfga tushadi." },
        { prompt: "R1(config-cmap)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "(config)#." },
        { prompt: "R1(config)#", task: "WAN-EDGE nomli policy-map yarating.", accept: ["policy-map WAN-EDGE"], explain: "(config-pmap)# — siyosat." },
        { prompt: "R1(config-pmap)#", task: "Siyosatda VOICE sinfini oching.", accept: ["class VOICE"], explain: "(config-pmap-c)# — shu sinf uchun harakat." },
        { prompt: "R1(config-pmap-c)#", task: "Unga kanalning 30% igacha ustuvor navbat bering.", accept: ["priority percent 30"], explain: "LLQ: ovoz birinchi chiqadi, lekin 30% dan oshmaydi." },
        { prompt: "R1(config-pmap-c)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "R1#. Siyosat tayyor — endi uni interfeysga qo'llaymiz." },
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)#." },
        { prompt: "R1(config)#", task: "WAN interfeysi Gi0/1 ga kiring.", accept: ["interface gigabitEthernet0/1"], explain: "Tiqilish shu yerda." },
        { prompt: "R1(config-if)#", task: "Siyosatni chiquvchi trafikka qo'llang.", accept: ["service-policy output WAN-EDGE"], explain: "QoS chiqish navbatida ishlaydi — shuning uchun output." },
      ],
    },
    {
      type: "practice",
      title: "Trafik sinflari rejasi",
      instructions: [
        "Kichik ofis uchun 4 ta sinf rejasini yozing: ovoz, video, biznes ilovalari, qolganlar.",
        "Har biri uchun DSCP belgisi va kanaldan ulush (%) bering.",
        "Ishonch chegarasi qayerda bo'lishini va nega ekanini yozing.",
      ],
    },
  ],
};
