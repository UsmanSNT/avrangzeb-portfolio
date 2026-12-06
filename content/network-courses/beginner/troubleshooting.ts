import type { Lesson } from "../types";

export const troubleshooting: Lesson = {
  id: "troubleshooting",
  title: "Muammoni topish: ping, tracert va diagnostika",
  summary: "Bosqich yakuni: «internet ishlamayapti» muammosini tizimli usulda tahlil qilish.",
  estimatedMinutes: 55,
  goals: [
    "Pastdan yuqoriga diagnostika ketma-ketligini yoddan bilasiz",
    "Ping natijasiga qarab muammo qaysi qatlamda ekanini aniqlaysiz",
    "tracert/traceroute natijasini o'qiy olasiz",
  ],
  requires: "Terminal; Cisco Packet Tracer (oldingi router laboratoriyasi)",
  recap: [
    "Ketma-ketlik: kabel/Wi-Fi → IP sozlamalari → 127.0.0.1 → gateway → 8.8.8.8 → domen.",
    "8.8.8.8 ishlab, domen ishlamasa — DNS muammosi.",
    "tracert paket yo'lini ko'rsatadi (TTL asosida).",
  ],
  steps: [
    {
      type: "learn",
      title: "Muammo — detektiv ishi",
      body: "«Internet ishlamayapti» degan shikoyat ko'p narsani anglatishi mumkin: kabel, Wi-Fi, IP, router, DNS yoki sayt o'zi. Mutaxassis taxmin qilmaydi — bir xil tartibda tekshiradi.",
      visual: {
        kind: "flow",
        title: "Pastdan yuqoriga: har tekshiruv yo'lning bir bo'lagini sinaydi",
        nodes: [
          { id: "pc", label: "Kompyuter", device: "pc", at: [0, 0] },
          { id: "gw", label: "Router", device: "homerouter", at: [1, 0], sub: "192.168.1.1" },
          { id: "isp", label: "Internet", device: "cloud", at: [2, 0], sub: "8.8.8.8" },
          { id: "web", label: "Sayt", device: "server", at: [3, 0], sub: "example.com" },
        ],
        links: [
          { a: "pc", b: "gw" },
          { a: "gw", b: "isp" },
          { a: "isp", b: "web" },
        ],
        frames: [
          {
            caption: "ping 192.168.1.1 — routergacha bo'lgan qism ishlayaptimi? Javob bor — kabel, Wi-Fi va IP sozlamalari joyida.",
            packets: [
              { path: ["pc", "gw"], label: "ping .1.1" },
              { path: ["gw", "pc"], label: "Javob", tone: "green", then: true },
            ],
          },
          {
            caption: "ping 8.8.8.8 — internetga chiqish bormi? Javob bor — router va provayder ishlayapti.",
            packets: [
              { path: ["pc", "gw", "isp"], label: "ping 8.8.8.8" },
              { path: ["isp", "gw", "pc"], label: "Javob", tone: "green", then: true },
            ],
          },
          {
            caption: "ping example.com — javob yo'q, nom IP'ga aylanmadi. Uzilish aynan shu qadamda: bu DNS muammosi.",
            packets: [{ path: ["pc", "gw", "isp"], label: "example.com?", tone: "amber", drop: true }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Pastdan yuqoriga tekshiruv",
      body: "Eng quyi qatlamdan boshlang. Qaysi qadamda uzilish chiqsa, muammo aynan shu yerda.",
      visual: {
        kind: "stack",
        layers: [
          { label: "6 · ping example.com", note: "DNS ishlayaptimi?" },
          { label: "5 · ping 8.8.8.8", note: "Internetga chiqish bormi?" },
          { label: "4 · ping gateway", note: "Router ko'rinyaptimi?" },
          { label: "3 · ping 127.0.0.1", note: "Tarmoq steki sog'lommi?" },
          { label: "2 · ipconfig /all", note: "IP sozlamalari to'g'rimi?", accent: true },
          { label: "1 · Kabel / Wi-Fi", note: "Ulanish bormi?", accent: true },
        ],
      },
    },
    {
      type: "order",
      title: "Tekshiruv tartibini yig'ing",
      prompt: "Qadamlarni pastdan yuqoriga, ya'ni tekshirish tartibida bosing.",
      items: [
        "Kabel / Wi-Fi ulanishi",
        "IP sozlamalari (ipconfig /all)",
        "ping 127.0.0.1",
        "ping gateway",
        "ping 8.8.8.8",
        "ping example.com",
      ],
    },
    {
      type: "quiz",
      question: "8.8.8.8 ga ping ishlaydi, lekin example.com ga ishlamaydi. Eng ehtimoliy sabab?",
      options: ["Kabel uzilgan", "DNS muammosi", "Gateway noto'g'ri", "Tarmoq kartasi buzilgan"],
      answerIndex: 1,
      explanation: "IP bo'yicha internet bor (ping ishlayapti), faqat nomni IP'ga aylantirish ishlamayapti — bu DNS muammosi.",
    },
    {
      type: "quiz",
      question: "ping 127.0.0.1 ishlaydi, lekin gateway'ga ping ishlamaydi. Muammo qayerda?",
      options: [
        "Kompyuterdagi tarmoq stekida",
        "Lokal tarmoqda (kabel, Wi-Fi, IP sozlamasi yoki router)",
        "Internet provayderda",
        "DNS serverda",
      ],
      answerIndex: 1,
      explanation: "Stek sog'lom, lekin router ko'rinmayapti, shuning uchun muammo lokal tarmoqda. Provayderdan oldin shuni tekshiring.",
    },
    {
      type: "quiz",
      question: "ipconfig /all da IP manzil 169.254.x.x ko'rinmoqda. Birinchi qadamingiz?",
      options: [
        "DNS'ni almashtirish",
        "DHCP server (router) bilan aloqani tekshirish",
        "Brauzerni qayta o'rnatish",
        "Saytni boshqa brauzerda ochish",
      ],
      answerIndex: 1,
      explanation: "169.254.x.x — DHCP javob bermagan. Avval kabel/Wi-Fi va routerning DHCP xizmatini tekshiring.",
    },
    {
      type: "learn",
      title: "tracert: paketning yo'li",
      body: "tracert (Linux: traceroute) paket o'tadigan har routerni ko'rsatadi. U TTL maydonidan foydalanadi: har router TTL'ni bittaga kamaytiradi, nolga yetganda xabar qaytaradi. «* * *» har doim xato degani emas, ba'zi routerlar ICMP'ni bloklaydi.",
      terminal: [
        "> tracert example.com",
        "1   <1 ms   192.168.1.1     (uy routeringiz)",
        "2    8 ms   10.20.0.1       (provayder)",
        "3    *      Request timed out.",
        "4   25 ms   93.184.216.34   (maqsad)",
      ],
      visual: {
        kind: "flow",
        title: "tracert TTL ni 1, 2, 3… qilib, har routerdan javob oladi",
        nodes: [
          { id: "pc", label: "Siz", device: "laptop", at: [0, 0] },
          { id: "r1", label: "Uy routeri", device: "homerouter", at: [1, 0], sub: "192.168.1.1" },
          { id: "r2", label: "Provayder", device: "router", at: [2, 0], sub: "10.20.0.1" },
          { id: "srv", label: "Maqsad", device: "server", at: [3, 0], sub: "93.184.216.34" },
        ],
        links: [
          { a: "pc", b: "r1" },
          { a: "r1", b: "r2" },
          { a: "r2", b: "srv" },
        ],
        frames: [
          {
            caption: "TTL=1: birinchi router TTL'ni 0 ga tushiradi, paketni tashlaydi va «Time exceeded» qaytaradi. 1-qadam topildi.",
            packets: [
              { path: ["pc", "r1"], label: "TTL=1", drop: true },
              { path: ["r1", "pc"], label: "Time exceeded", tone: "amber", then: true },
            ],
            table: { title: "tracert natijasi", rows: ["1  <1 ms  192.168.1.1"] },
          },
          {
            caption: "TTL=2: paket ikkinchi routergacha yetadi va o'sha yerda «o'ladi». 2-qadam topildi.",
            packets: [
              { path: ["pc", "r1", "r2"], label: "TTL=2", drop: true },
              { path: ["r2", "r1", "pc"], label: "Time exceeded", tone: "amber", then: true },
            ],
            table: { title: "tracert natijasi", rows: ["1  <1 ms  192.168.1.1", "2   8 ms  10.20.0.1"] },
          },
          {
            caption: "TTL=3: paket maqsadga yetdi, u odatdagidek javob beradi. Yo'l to'liq chizildi.",
            packets: [
              { path: ["pc", "r1", "r2", "srv"], label: "TTL=3" },
              { path: ["srv", "r2", "r1", "pc"], label: "Javob", tone: "green", then: true },
            ],
            table: { title: "tracert natijasi", rows: ["1  <1 ms  192.168.1.1", "2   8 ms  10.20.0.1", "3  25 ms  93.184.216.34"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "traceroute paket yo'lini aniqlash uchun qaysi maydondan foydalanadi?",
      options: ["MAC manzil", "TTL", "Port raqami", "DNS yozuvi"],
      answerIndex: 1,
      explanation: "TTL har routerda kamayadi. Nolga yetganda router xabar qaytaradi va shu bilan yo'l ma'lum bo'ladi.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: yo'lni kuzatish",
      prompt: "example.com ga paket yo'lini ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "tracert example.com", os: "Windows" },
        { command: "traceroute example.com", os: "Linux, macOS" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "To'liq diagnostika ketma-ketligi",
      tasks: [
        "Quyidagi buyruqlarni tartib bilan bajaring va har birining natijasini daftarga yozing.",
        "Qaysi qadam ishlamaganini yoki hamma qadam nimani tasdiqlaganini yozing.",
        "Natijani 1-darsda chizgan tarmoq rasmi bilan solishtiring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "ipconfig /all", note: "IP, maska, gateway va DNS to'g'riligini ko'rsatadi. Linux: ip a, macOS: ifconfig.", ifFails: "Manzil yo'q yoki 169.254.x.x: kabel/Wi-Fi yoki DHCP muammosi." },
          { command: "ping 127.0.0.1", note: "Kompyuterning o'z tarmoq stekini tekshiradi.", ifFails: "Tarmoq steki yoki tarmoq kartasi drayveri buzilgan." },
          { command: "ping <gateway IP>", note: "Routerga yetib borish mumkinligini tekshiradi. <gateway IP> — 1-darsdagi manzil.", ifFails: "Lokal tarmoqda muammo: kabel, Wi-Fi, IP sozlamasi yoki router." },
          { command: "ping 8.8.8.8", note: "Internetga chiqishni tekshiradi (nom ishlatmasdan).", ifFails: "Router internetga chiqmayapti: provayder yoki router sozlamasi." },
          { command: "ping example.com", note: "Nom orqali ishlashni, ya'ni DNS'ni tekshiradi.", ifFails: "8.8.8.8 ishlab, bu ishlamasa — DNS muammosi." },
          { command: "tracert example.com", note: "Paket yo'lidagi har routerni ko'rsatadi. Linux/macOS: traceroute example.com." },
        ],
      },
      expected: "Barcha 6 qadam natijasi daftarda bor. Hamma narsa ishlasa, har qadamda aynan nima tasdiqlangani yozilgan.",
    },
    {
      type: "lab",
      title: "Muammoni sun'iy ravishda keltiring",
      tasks: [
        "Packet Tracer'da oldingi router laboratoriyasini oching.",
        "Biror PC'dagi default gateway'ni noto'g'ri kiriting va ping qiling.",
        "Qaysi qadamda uzilganini toping, so'ng gateway'ni to'g'rilang.",
      ],
      expected: "Noto'g'ri gateway bilan o'z subnetga ping ishlaydi, boshqa tarmoqqa ishlamaydi. To'g'rilangach aloqa tiklanadi.",
    },
    {
      type: "quiz",
      question: "Ssenariy: ipconfig da IP 192.168.1.50, maska 255.255.255.0, gateway 192.168.2.1. Lokal printerga ping ishlaydi, internetga yo'q. Sabab?",
      options: ["DNS server noto'g'ri", "Gateway boshqa subnetda — noto'g'ri sozlangan", "Kabel shikastlangan", "Wi-Fi kanali band"],
      answerIndex: 1,
      explanation: "Gateway hostning o'z subnetida bo'lishi kerak (192.168.1.x). Lokal aloqa ishlaydi, boshqa tarmoqlarga chiqish yo'q.",
    },
    {
      type: "quiz",
      question: "Ssenariy: ping 8.8.8.8 da javoblarning 30% i yo'qolmoqda, kechikish 20 ms dan 400 ms gacha sakramoqda. Birinchi gumon?",
      options: ["DNS muammosi", "Kanal tiqilib qolgan yoki fizik muammo (Wi-Fi shovqini, kabel, port xatolari)", "IP manzil noto'g'ri", "Brauzer eskirgan"],
      answerIndex: 1,
      explanation: "Paket yo'qolishi va beqaror kechikish — yuklama yoki 1-qatlam muammosi. Kabel orqali ulanib solishtiring, port xatolarini tekshiring.",
    },
    {
      type: "quiz",
      question: "Ssenariy: faqat bitta saytni ochib bo'lmayapti, boshqalari ishlaydi; nslookup to'g'ri IP qaytaryapti, ping ham ishlayapti. Keyingi qadam?",
      options: [
        "Router'ni qayta yuklash",
        "Saytning portini tekshirish (masalan, curl -I https://sayt) — muammo veb-xizmat yoki filtrda bo'lishi mumkin",
        "Kabelni almashtirish",
        "DHCP'ni yangilash",
      ],
      answerIndex: 1,
      explanation: "1–3-qatlamlar va DNS joyida. Endi 4–7-qatlamlarni tekshirish kerak: port, sertifikat, proxy yoki firewall.",
    },
    {
      type: "practice",
      title: "Do'stingiz bilan o'yin",
      instructions: [
        "Do'stingiz yoki oila a'zosidan muammo yaratishni so'rang: Wi-Fi o'chirish yoki DNS ga noto'g'ri qiymat yozish.",
        "Siz o'sha 6 qadamli ketma-ketlik bo'yicha sababni toping.",
        "Qaysi qadamda topganingizni aytib bering.",
      ],
    },
  ],
};
