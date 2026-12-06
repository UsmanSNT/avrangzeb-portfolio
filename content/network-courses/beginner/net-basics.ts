import type { Lesson } from "../types";

export const netBasics: Lesson = {
  id: "net-basics",
  title: "Tarmoq nima va qurilmalar kim",
  summary: "Host, switch, router, paket va protokol. O'z kompyuteringiz tarmoq sozlamalarini topasiz.",
  estimatedMinutes: 40,
  goals: [
    "Tarmoq, host, switch va routerni bir-biridan farqlay olasiz",
    "Paket va protokol nima ekanini tushuntirib bera olasiz",
    "O'z kompyuteringizning IP manzili va gateway'ini topasiz",
  ],
  requires: "Kompyuteringizdagi terminal (Windows: cmd, Linux/macOS: Terminal)",
  recap: [
    "Router tarmoqlarni, switch esa bitta tarmoq ichidagi hostlarni ulaydi.",
    "Ma'lumot paketlarga bo'linib yuboriladi, protokol esa kelishilgan qoidalar to'plami.",
    "ipconfig /all (yoki ip a) buyrug'i qurilmaning tarmoq sozlamalarini ko'rsatadi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Tarmoq nima?",
      body: "Tarmoq — ma'lumot almashish uchun o'zaro ulangan qurilmalar to'plami. Uyingizdagi Wi-Fi router telefon va noutbukni ulab turgan bo'lsa, siz allaqachon tarmoqdan foydalanyapsiz.",
      visual: {
        kind: "flow",
        title: "Uy tarmog'i: telefon, noutbuk, Wi-Fi router va internet",
        nodes: [
          { id: "net", label: "Internet", device: "cloud", at: [1, 0] },
          { id: "router", label: "Wi-Fi router", device: "homerouter", at: [1, 1] },
          { id: "phone", label: "Telefon", device: "phone", at: [0, 2] },
          { id: "laptop", label: "Noutbuk", device: "laptop", at: [2, 2] },
        ],
        links: [
          { a: "net", b: "router" },
          { a: "router", b: "phone", medium: "wireless" },
          { a: "router", b: "laptop", medium: "wireless" },
        ],
        frames: [
          {
            caption: "Telefondan noutbukka rasm yuboryapsiz: u havo orqali routerga, router esa noutbukka yetkazadi.",
            packets: [{ path: ["phone", "router", "laptop"], label: "Rasm" }],
          },
          {
            caption: "Noutbuk saytni ochmoqchi: so'rov router orqali internetga chiqadi.",
            packets: [{ path: ["laptop", "router", "net"], label: "So'rov" }],
          },
          {
            caption: "Sayt javobi xuddi shu yo'l bilan qaytadi. Bularning hammasi — tarmoq.",
            packets: [{ path: ["net", "router", "laptop"], label: "Javob", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Uyingizda telefon va noutbuk bitta Wi-Fi routerga ulangan. Bu nima?",
      options: ["Kichik kompyuter tarmog'i", "Dastur", "Operatsion tizim", "Brauzer"],
      answerIndex: 0,
      explanation: "Ha, ikki va undan ortiq o'zaro ulangan qurilma — tarmoq. Bunday kichik tarmoq LAN deyiladi.",
    },
    {
      type: "learn",
      title: "Uchta asosiy qurilma",
      body: "Tarmoqni uchta turdagi qurilma quradi.",
      points: [
        "Host — oddiy qurilma: kompyuter, telefon, server, printer.",
        "Switch — bitta tarmoq ichidagi hostlarni bir-biriga ulaydi.",
        "Router — turli tarmoqlarni ulaydi, internetga chiqish eshigi.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "Host", device: "pc" },
          { title: "Switch", device: "switch" },
          { title: "Router", device: "router" },
        ],
        rows: [
          {
            label: "Nima qiladi",
            values: [
              "Ma'lumotni yaratadi va qabul qiladi",
              "Bitta tarmoq ichidagi hostlarni ulaydi",
              "Turli tarmoqlarni ulaydi, internetga chiqaradi",
            ],
          },
          {
            label: "Misollar",
            values: ["Kompyuter, telefon, server, printer", "Ofis switch'i, uy routeridagi LAN portlar", "Ofis routeri, uy Wi-Fi routeri"],
          },
          {
            label: "Qayerda turadi",
            values: ["Ish stolida, qo'lingizda, serverxonada", "Shkafda yoki qavat burchagida", "Tarmoq chegarasida: ichki tarmoq va provayder orasida"],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Ular qanday ulanadi?",
      body: "Hostlar switchga, switch routerga, router esa internetga ulanadi. Har paket shu zanjir bo'ylab yuradi.",
      visual: {
        kind: "flow",
        title: "Ikki host, switch, router va internet",
        nodes: [
          { id: "pc1", label: "Host 1", device: "pc", at: [0, 0] },
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "r", label: "Router", device: "router", at: [2, 0] },
          { id: "net", label: "Internet", device: "cloud", at: [3, 0] },
          { id: "pc2", label: "Host 2", device: "pc", at: [1, 1] },
        ],
        links: [
          { a: "pc1", b: "sw" },
          { a: "pc2", b: "sw" },
          { a: "sw", b: "r" },
          { a: "r", b: "net" },
        ],
        frames: [
          {
            caption: "Host 1 Host 2 ga fayl yuboryapti. Ikkalasi bitta tarmoqda, shuning uchun paket faqat switch orqali o'tadi — routerga ehtiyoj yo'q.",
            packets: [{ path: ["pc1", "sw", "pc2"], label: "Fayl" }],
          },
          {
            caption: "Endi Host 1 saytni ochmoqchi. Sayt boshqa tarmoqda: paket switch'dan routerga, router esa internetga o'tadi.",
            focus: ["r"],
            packets: [{ path: ["pc1", "sw", "r", "net"], label: "So'rov" }],
          },
          {
            caption: "Javob teskari zanjir bo'ylab qaytadi: internet → router → switch → Host 1.",
            packets: [{ path: ["net", "r", "sw", "pc1"], label: "Javob", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Qaysi qurilma turli tarmoqlarni (masalan, uy tarmog'i va internetni) bir-biriga ulaydi?",
      options: ["Switch", "Router", "Printer", "Host"],
      answerIndex: 1,
      explanation: "Router tarmoqlar o'rtasida paketlarni yo'naltiradi. Switch esa faqat bitta tarmoq ichida ishlaydi.",
    },
    {
      type: "learn",
      title: "Ma'lumot — paketlar bo'lib yuboriladi",
      body: "Rasm yoki xabar tarmoqda bir butun holda emas, paket deb ataluvchi kichik bo'laklarga bo'linib yuboriladi. Har paketda manzil bor. Qabul qiluvchi bo'laklarni qayta yig'adi.",
      points: ["Katta fayl yuzlab paketga bo'linadi.", "Paketlar turli yo'llardan borishi mumkin.", "Yo'qolgan paket qayta yuboriladi."],
      visual: {
        kind: "flow",
        title: "Rasm uchta paketga bo'linib, turli yo'llar bilan yetib boradi",
        nodes: [
          { id: "pc", label: "Siz", device: "laptop", at: [0, 0.5] },
          { id: "r1", label: "R1", device: "router", at: [1, 0.5] },
          { id: "r2", label: "R2", device: "router", at: [2, 0] },
          { id: "r3", label: "R3", device: "router", at: [2, 1] },
          { id: "r4", label: "R4", device: "router", at: [3, 0.5] },
          { id: "srv", label: "Do'stingiz", device: "pc", at: [4, 0.5] },
        ],
        links: [
          { a: "pc", b: "r1" },
          { a: "r1", b: "r2" },
          { a: "r1", b: "r3" },
          { a: "r2", b: "r4" },
          { a: "r3", b: "r4" },
          { a: "r4", b: "srv" },
        ],
        frames: [
          {
            caption: "Rasm uchta paketga bo'lindi. Har paketda qabul qiluvchining manzili va tartib raqami bor.",
            packets: [{ path: ["pc", "r1"], label: "1" }],
            table: { title: "Do'stingiz qabul qildi", rows: ["hali hech narsa"] },
          },
          {
            caption: "Paketlar turli yo'llardan ketishi mumkin: 1-paket R2 orqali, 2-paket R3 orqali.",
            packets: [
              { path: ["pc", "r1", "r2", "r4", "srv"], label: "1" },
              { path: ["pc", "r1", "r3", "r4", "srv"], label: "2", tone: "violet" },
            ],
            table: { title: "Do'stingiz qabul qildi", rows: ["1-paket ✓", "2-paket ✓"] },
          },
          {
            caption: "3-paket yo'lda yo'qoldi (masalan, tirband router uni tashladi).",
            packets: [{ path: ["pc", "r1", "r3"], label: "3", tone: "amber", drop: true }],
            table: { title: "Do'stingiz qabul qildi", rows: ["1-paket ✓", "2-paket ✓", "3-paket — kelmadi"] },
          },
          {
            caption: "Qabul qiluvchi 3-paket yetishmayotganini sezadi va u qayta yuboriladi.",
            packets: [{ path: ["pc", "r1", "r2", "r4", "srv"], label: "3", tone: "green" }],
            table: { title: "Do'stingiz qabul qildi", rows: ["1-paket ✓", "2-paket ✓", "3-paket ✓ (qayta)"] },
          },
          {
            caption: "Bo'laklar tartib raqami bo'yicha qayta yig'iladi — rasm ochiladi.",
            focus: ["srv"],
            table: { title: "Do'stingiz qabul qildi", rows: ["1 + 2 + 3 → rasm tayyor"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Protokol — kelishilgan qoidalar",
      body: "Protokol — qurilmalar o'zaro kelishgan qoidalar to'plami. Ikki qurilma bir xil protokolda gaplashsa, ishlab chiqaruvchisidan qat'i nazar bir-birini tushunadi. Shuning uchun Cisco, MikroTik va TP-Link bitta tarmoqda ishlay oladi.",
    },
    {
      type: "quiz",
      question: "Protokol nima?",
      options: ["Kabel turi", "Qurilmalar kelishgan qoidalar to'plami", "Dastur nomi", "Tarmoq tezligi"],
      answerIndex: 1,
      explanation: "Protokol — qurilmalar ma'lumot almashishda amal qiladigan qoidalar. Misollar: IP, TCP, HTTP, DNS.",
    },
    {
      type: "learn",
      title: "Tarmoq turlari va topologiyalar",
      body: "Tarmoqlar o'lchami va tuzilishiga qarab nomlanadi. Bu atamalar ish suhbatlarida va hujjatlarda doim uchraydi.",
      points: [
        "LAN — bitta bino yoki ofis; WLAN — simsiz LAN; WAN — shaharlar va mamlakatlar orasidagi tarmoq.",
        "Yulduz (star) — hamma qurilma markaziy switch'ga ulangan; bugungi LAN'larning asosiy tuzilishi.",
        "To'liq yoki qisman mesh — qurilmalar bir-biriga bir necha yo'l bilan ulangan; ishonchlilik uchun (yadro tarmoqlari).",
        "Klient-server — xizmatni server beradi; peer-to-peer — qurilmalar teng huquqli.",
      ],
      visual: {
        kind: "flow",
        title: "Ikki shahardagi LAN'lar WAN orqali bog'langan",
        nodes: [
          { id: "r1", label: "Router", device: "router", at: [0.5, 0] },
          { id: "sw1", label: "Switch", device: "switch", at: [0.5, 1] },
          { id: "pc1", label: "Kompyuter", device: "pc", at: [0, 2] },
          { id: "lap", label: "Noutbuk", device: "laptop", at: [1, 2] },
          { id: "r2", label: "Router", device: "router", at: [2.5, 0] },
          { id: "sw2", label: "Switch", device: "switch", at: [2.5, 1] },
          { id: "pc3", label: "Kompyuter", device: "pc", at: [2, 2] },
          { id: "srv", label: "Server", device: "server", at: [3, 2] },
        ],
        links: [
          { a: "r1", b: "r2", medium: "serial", label: "WAN" },
          { a: "r1", b: "sw1" },
          { a: "sw1", b: "pc1" },
          { a: "sw1", b: "lap" },
          { a: "r2", b: "sw2" },
          { a: "sw2", b: "pc3" },
          { a: "sw2", b: "srv" },
        ],
        zones: [
          { label: "Toshkent · LAN", tone: "cyan", from: [0, 0], to: [1, 2] },
          { label: "Samarqand · LAN", tone: "green", from: [2, 0], to: [3, 2] },
        ],
        frames: [
          {
            caption: "LAN — bitta bino yoki ofis. Tuzilishi yulduz (star): hamma qurilma markaziy switch'ga ulangan.",
            focus: ["sw1"],
            packets: [{ path: ["pc1", "sw1", "lap"], label: "LAN" }],
          },
          {
            caption: "WAN — shaharlar orasidagi tarmoq. Toshkentdagi kompyuter Samarqanddagi serverga murojaat qilyapti.",
            focus: ["r1", "r2"],
            packets: [{ path: ["pc1", "sw1", "r1", "r2", "sw2", "srv"], label: "So'rov", tone: "violet" }],
          },
          {
            caption: "Klient-server: xizmatni server beradi, kompyuter esa uni so'raydi. Javob WAN orqali qaytyapti.",
            packets: [{ path: ["srv", "sw2", "r2", "r1", "sw1", "pc1"], label: "Javob", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Ofisdagi barcha kompyuterlar bitta switch'ga ulangan. Bu qaysi topologiya?",
      options: ["Halqa (ring)", "Yulduz (star)", "To'liq mesh", "Shina (bus)"],
      answerIndex: 1,
      explanation: "Markaziy qurilmaga ulangan qurilmalar — yulduz topologiyasi. Switch ishdan chiqsa, butun segment to'xtaydi; shuning uchun muhim joylarda zaxira qo'shiladi.",
    },
    {
      type: "learn",
      title: "Tezlik emas, sifat: to'rt ko'rsatkich",
      body: "Foydalanuvchi «internet sekin» deganda to'rt xil narsani nazarda tutishi mumkin. Ularni farqlash diagnostikani tezlashtiradi.",
      points: [
        "Bandwidth (o'tkazuvchanlik) — kanalning nazariy sig'imi, masalan 1 Gbit/s.",
        "Throughput — amalda erishilgan tezlik.",
        "Latency (kechikish) — paketning borib-kelish vaqti, ms da (ping ko'rsatadi).",
        "Jitter — kechikishning o'zgaruvchanligi; packet loss — yo'qolgan paketlar ulushi. Ovoz va video uchun eng muhimi shu ikkisi.",
      ],
    },
    {
      type: "quiz",
      question: "Video qo'ng'iroqda ovoz uzilib-uzilib kelmoqda, yuklab olish tezligi esa yaxshi. Avval qaysi ko'rsatkichni tekshirasiz?",
      options: ["Bandwidth", "Jitter va packet loss", "Kabel toifasi", "Disk hajmi"],
      answerIndex: 1,
      explanation: "Real vaqt trafiki kechikish o'zgaruvchanligi va paket yo'qolishiga sezgir; katta yuklab olish tezligi buni hal qilmaydi.",
    },
    {
      type: "lab",
      title: "Kompyuteringiz tarmoq sozlamalarini toping",
      tasks: [
        "Terminal oching (Windows: Win + R, so'ng cmd; Linux/macOS: Terminal).",
        "Quyidagi buyruqlardan o'z tizimingizdagisini qo'lda yozing.",
        "IPv4 manzil, subnet mask va default gateway qiymatlarini daftarga yozib oling.",
      ],
      commands: {
        mode: "choose-one",
        items: [
          { command: "ipconfig /all", note: "Barcha tarmoq sozlamalarini ko'rsatadi: IP, maska, gateway, DNS.", os: "Windows" },
          { command: "ip a", note: "Tarmoq interfeyslari va ularning IP manzillarini ko'rsatadi.", os: "Linux" },
          { command: "ifconfig", note: "Interfeys sozlamalarini ko'rsatadi.", os: "macOS" },
        ],
      },
      expected: "IPv4 manzilingiz (odatda 192.168.x.x yoki 10.x.x.x), subnet mask va gateway manzili ko'rinadi.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: tarmoq sozlamalari buyrug'i",
      prompt: "Tarmoq sozlamalarini ko'rsatadigan buyruqni yozing (o'z tizimingizdagisini).",
      options: [
        { command: "ipconfig /all", os: "Windows" },
        { command: "ip a", os: "Linux" },
        { command: "ifconfig", os: "macOS" },
      ],
      reps: 3,
    },
    {
      type: "learn",
      title: "Loopback: kompyuter o'z-o'zini chaqiradi",
      body: "127.0.0.1 — kompyuteringizning o'zi. Bu manzilga yuborilgan paket tashqariga chiqmaydi, shuning uchun u kompyuterdagi tarmoq dasturiy qismi sog'lom ishlayotganini tekshiradi.",
      terminal: ["> ping 127.0.0.1", "Reply from 127.0.0.1: bytes=32 time<1ms TTL=128", "Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)"],
    },
    {
      type: "quiz",
      question: "ping 127.0.0.1 nimani tekshiradi?",
      options: ["Internet tezligini", "Router ishlashini", "Kompyuterdagi tarmoq stekini", "DNS serverni"],
      answerIndex: 2,
      explanation: "Paket kompyuterdan chiqmaydi, shuning uchun bu buyruq faqat lokal tarmoq stekining sog'lig'ini ko'rsatadi.",
    },
    {
      type: "practice",
      title: "Uy tarmog'ingizni chizing",
      instructions: [
        "Daftarga uyingiz tarmog'ini chizing: telefon, noutbuk, Wi-Fi router va internet.",
        "Har qurilma yoniga uning turini yozing: host yoki router.",
        "Bitta qurilmaning IP manzilini yonida yozing (ipconfig natijasidan).",
      ],
    },
  ],
};
