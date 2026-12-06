import type { Lesson } from "../types";

export const dnsDhcpPorts: Lesson = {
  id: "dns-dhcp-ports",
  title: "DNS, DHCP, TCP/UDP va portlar",
  summary: "Kompyuter manzilni qanday oladi, nomni qanday topadi va ilovalar qanday ajratiladi.",
  estimatedMinutes: 60,
  goals: [
    "DHCP jarayonini (DORA) tartib bilan ayta olasiz",
    "DNS nima qilishini tushuntirib bera olasiz",
    "Asosiy portlar va TCP bilan UDP farqini bilasiz",
  ],
  requires: "Terminal",
  recap: [
    "DHCP: Discover → Offer → Request → Acknowledge.",
    "DNS domen nomini IP manzilga aylantiradi.",
    "Portlar: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS. TCP ishonchli, UDP tez.",
  ],
  steps: [
    {
      type: "learn",
      title: "DHCP: manzilni kim beradi?",
      body: "Kompyuter tarmoqqa ulanganda IP manzilni qo'lda kiritmaydi. DHCP server unga avtomatik IP, maska, gateway va DNS beradi. Odatda bu uy routeringizning vazifasi.",
      visual: {
        kind: "flow",
        title: "Yangi ulangan noutbuk DHCP serverdan sozlamalarni oladi",
        nodes: [
          { id: "lap", label: "Noutbuk", device: "laptop", at: [0, 0] },
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "r", label: "Router (DHCP)", device: "router", at: [2, 0] },
        ],
        links: [
          { a: "lap", b: "sw" },
          { a: "sw", b: "r" },
        ],
        frames: [
          {
            caption: "Noutbuk tarmoqqa ulandi: hali IP manzili yo'q. U hammaga «kim manzil beradi?» deb so'raydi.",
            packets: [{ path: ["lap", "sw", "r"], label: "Discover", tone: "amber" }],
            table: { title: "Noutbuk sozlamalari", rows: ["IP: —", "Maska: —", "Gateway: —", "DNS: —"] },
          },
          {
            caption: "Router (DHCP server) bo'sh manzilni taklif qiladi, noutbuk uni so'raydi va tasdiq oladi.",
            packets: [{ path: ["r", "sw", "lap"], label: "Offer · Ack", tone: "green" }],
            table: {
              title: "Noutbuk sozlamalari",
              rows: ["IP: 192.168.1.10", "Maska: 255.255.255.0", "Gateway: 192.168.1.1", "DNS: 192.168.1.1"],
            },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "DORA: to'rt qadam",
      body: "Jarayon to'rt xabardan iborat: Discover, Offer, Request, Acknowledge.",
      visual: {
        kind: "sequence",
        actors: ["Klient", "DHCP server"],
        messages: [
          {
            from: 0,
            to: 1,
            label: "Discover (broadcast): kim IP beradi?",
            note: "Klientda hali manzil yo'q, shuning uchun manba 0.0.0.0, manzil 255.255.255.255 — hammaga.",
          },
          {
            from: 1,
            to: 0,
            label: "Offer: 192.168.1.10 ni taklif qilaman",
            note: "Server pool'dan bo'sh manzilni tanlab, maska, gateway, DNS va ijara muddati bilan taklif qiladi.",
          },
          {
            from: 0,
            to: 1,
            label: "Request: shu manzilni olaman",
            note: "Klient taklifni rasman so'raydi. Broadcast bo'lgani uchun boshqa DHCP serverlar ham taklifi rad etilganini bilib oladi.",
          },
          {
            from: 1,
            to: 0,
            label: "Acknowledge: tasdiqlandi",
            note: "Server tasdiqlaydi. Endi klient manzilni ijara muddati davomida ishlatadi.",
          },
        ],
      },
    },
    {
      type: "order",
      title: "DORA tartibini yig'ing",
      prompt: "DHCP xabarlarini to'g'ri tartibda bosing.",
      items: ["Discover", "Offer", "Request", "Acknowledge"],
    },
    {
      type: "learn",
      title: "DNS: nomdan manzilga",
      body: "Odamlar example.com ni eslab qoladi, kompyuterlar esa IP bilan ishlaydi. DNS server nomni IP manzilga aylantiradi, shuning uchun u internetning «telefon kitobi» deyiladi.",
      visual: {
        kind: "flow",
        title: "Brauzer avval DNS'dan IP manzilni so'raydi, keyin saytga murojaat qiladi",
        nodes: [
          { id: "pc", label: "Brauzer", device: "laptop", at: [0, 0.5] },
          { id: "r", label: "Router", device: "homerouter", at: [1, 0.5] },
          { id: "dns", label: "DNS server", device: "server", at: [2, 0], sub: "8.8.8.8" },
          { id: "web", label: "example.com", device: "server", at: [2, 1], sub: "93.184.216.34" },
        ],
        links: [
          { a: "pc", b: "r" },
          { a: "r", b: "dns" },
          { a: "r", b: "web" },
        ],
        frames: [
          {
            caption: "Siz example.com deb yozdingiz. Kompyuter IP bilan ishlaydi, shuning uchun avval DNS serverdan so'raydi.",
            packets: [{ path: ["pc", "r", "dns"], label: "example.com?", tone: "amber" }],
          },
          {
            caption: "DNS javob beradi: example.com = 93.184.216.34.",
            packets: [{ path: ["dns", "r", "pc"], label: "93.184.216.34", tone: "green" }],
            table: { title: "Kompyuterning DNS keshi", rows: ["example.com → 93.184.216.34"] },
          },
          {
            caption: "Endi brauzer saytning o'ziga — 93.184.216.34 manziliga ulanadi. DNS ishlamasa, internet «bor», lekin saytlar ochilmaydi.",
            packets: [{ path: ["pc", "r", "web"], label: "HTTPS" }],
            table: { title: "Kompyuterning DNS keshi", rows: ["example.com → 93.184.216.34"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "DNS nima qiladi?",
      options: [
        "Domen nomini IP manzilga aylantiradi",
        "Kompyuterga IP manzil beradi",
        "Trafikni shifrlaydi",
        "MAC manzilni topadi",
      ],
      answerIndex: 0,
      explanation: "DNS nomni IP'ga aylantiradi. Manzil berish — DHCP, MAC'ni topish — ARP vazifasi.",
    },
    {
      type: "learn",
      title: "DNS ierarxiyasi",
      body: "Kompyuter o'zi butun internetni bilmaydi. U so'rovni rekursiv resolver'ga (provayder yoki 8.8.8.8) beradi, resolver esa daraxt bo'ylab qidiradi va javobni TTL muddatiga keshlaydi.",
      visual: {
        kind: "flow",
        title: "Resolver DNS daraxti bo'ylab javobni qidiradi",
        nodes: [
          { id: "pc", label: "Kompyuter", device: "laptop", at: [0, 1] },
          { id: "res", label: "Resolver", device: "server", at: [1, 1], sub: "8.8.8.8" },
          { id: "root", label: "Root", device: "server", at: [2, 0], sub: "." },
          { id: "tld", label: "TLD", device: "server", at: [2, 1], sub: ".com" },
          { id: "auth", label: "Authoritative", device: "server", at: [2, 2], sub: "example.com" },
        ],
        links: [
          { a: "pc", b: "res" },
          { a: "res", b: "root" },
          { a: "res", b: "tld" },
          { a: "res", b: "auth" },
        ],
        frames: [
          {
            caption: "Kompyuter so'rovni resolver'ga beradi va javobni kutadi. Qolgan ishni resolver bajaradi.",
            packets: [{ path: ["pc", "res"], label: "example.com?", tone: "amber" }],
          },
          {
            caption: "Resolver root serverdan so'raydi. Root: «Bilmayman, lekin .com serverlari mana bular».",
            packets: [
              { path: ["res", "root"], label: "?", tone: "amber" },
              { path: ["root", "res"], label: ".com →", tone: "violet", then: true },
            ],
            table: { title: "Resolver bilgani", rows: [".com → TLD serverlari"] },
          },
          {
            caption: ".com (TLD) server: «example.com'ning authoritative serveriga boring».",
            packets: [
              { path: ["res", "tld"], label: "?", tone: "amber" },
              { path: ["tld", "res"], label: "NS →", tone: "violet", then: true },
            ],
            table: { title: "Resolver bilgani", rows: [".com → TLD serverlari", "example.com → uning NS serveri"] },
          },
          {
            caption: "Authoritative server aniq javob beradi: example.com = 93.184.216.34.",
            packets: [
              { path: ["res", "auth"], label: "?", tone: "amber" },
              { path: ["auth", "res"], label: "93.184.216.34", tone: "green", then: true },
            ],
            table: { title: "Resolver bilgani", rows: [".com → TLD serverlari", "example.com → uning NS serveri", "example.com = 93.184.216.34 (TTL 3600)"] },
          },
          {
            caption: "Resolver javobni TTL muddatiga keshlaydi va kompyuterga qaytaradi. Keyingi so'rovchi javobni darhol oladi.",
            packets: [{ path: ["res", "pc"], label: "93.184.216.34", tone: "green" }],
            table: { title: "Resolver bilgani", rows: [".com → TLD serverlari", "example.com → uning NS serveri", "example.com = 93.184.216.34 (TTL 3600)"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Ko'p uchraydigan DNS yozuvlari",
      body: "Ish joyida bularning barchasiga duch kelasiz.",
      points: [
        "A / AAAA — nomdan IPv4 / IPv6 manzil.",
        "CNAME — laqab: www.example.com → example.com.",
        "MX — domen pochtasini qabul qiluvchi server.",
        "NS — domenning authoritative serverlari; SOA — zona haqida asosiy ma'lumot.",
        "PTR — teskari so'rov: IP'dan nom. TXT — matn (SPF, domen tasdig'i).",
      ],
    },
    {
      type: "quiz",
      question: "Qaysi yozuv IP manzildan domen nomini topish (teskari so'rov) uchun ishlatiladi?",
      options: ["A", "MX", "PTR", "CNAME"],
      answerIndex: 2,
      explanation: "PTR — reverse DNS. Masalan, loglarda IP o'rniga nom ko'rsatish uchun.",
    },
    {
      type: "learn",
      title: "DHCP ijarasi",
      body: "DHCP manzilni abadiy emas, ijara muddatiga beradi. Muddatning yarmi (T1, 50%) o'tganda klient o'sha serverdan unicast bilan uzaytirishni so'raydi. Javob bo'lmasa, 87,5% (T2) da istalgan serverdan broadcast bilan so'raydi. Muddat tugasa, manzildan voz kechadi.",
      visual: {
        kind: "timeline",
        stages: [
          { label: "Ijara boshlandi", duration: "0%", tone: "green", note: "Klient manzilni oldi, masalan, 8 soatlik ijaraga." },
          { label: "T1 — yangilash", duration: "50% · 4 soat", tone: "cyan", note: "Klient o'sha serverdan unicast bilan uzaytirishni so'raydi. Odatda shu yerda hammasi hal bo'ladi." },
          { label: "T2 — qayta ulanish", duration: "87,5% · 7 soat", tone: "amber", note: "Server javob bermadi: endi istalgan DHCP serverdan broadcast bilan so'raydi." },
          { label: "Ijara tugadi", duration: "100%", tone: "red", note: "Javob bo'lmasa, klient manzildan voz kechadi va DORA'ni boshidan boshlaydi." },
        ],
      },
    },
    {
      type: "quiz",
      question: "Ijara muddati 8 soat. Klient birinchi marta qachon uzaytirishga urinadi?",
      options: ["1 soatdan keyin", "4 soatdan keyin (T1, 50%)", "7 soatdan keyin", "8 soat tugaganda"],
      answerIndex: 1,
      explanation: "T1 — ijaraning 50% i: 4 soat.",
    },
    {
      type: "learn",
      title: "Port: xona raqami",
      body: "IP manzil — bino manzili bo'lsa, port — undagi xona raqami. Port (0–65535) kompyuterdagi qaysi dasturga murojaat qilinayotganini ko'rsatadi.",
      visual: {
        kind: "flow",
        title: "Bitta serverdagi turli xizmatlar turli portlarda tinglaydi",
        nodes: [
          { id: "pc", label: "Kompyuter", device: "laptop", at: [0, 1] },
          { id: "web", label: "Veb · 443", device: "server", at: [2, 0] },
          { id: "ssh", label: "SSH · 22", device: "server", at: [2, 1] },
          { id: "dns", label: "DNS · 53", device: "server", at: [2, 2] },
        ],
        links: [
          { a: "pc", b: "web" },
          { a: "pc", b: "ssh" },
          { a: "pc", b: "dns" },
        ],
        frames: [
          {
            caption: "Server manzili bitta — 10.0.0.5 («bino»). Ichida esa bir nechta xizmat bor, har biri o'z «xonasi» — portida tinglaydi.",
            focus: ["web", "ssh", "dns"],
          },
          {
            caption: "Brauzer 10.0.0.5:443 ga murojaat qiladi — so'rov veb-serverga tushadi.",
            packets: [{ path: ["pc", "web"], label: ":443" }],
          },
          {
            caption: "Administrator 10.0.0.5:22 ga ulanadi — SSH xizmatiga.",
            packets: [{ path: ["pc", "ssh"], label: ":22", tone: "violet" }],
          },
          {
            caption: "DNS so'rovi esa 53-portga boradi. Port yopiq bo'lsa, server ishlab tursa ham xizmat ochilmaydi.",
            packets: [{ path: ["pc", "dns"], label: ":53", tone: "amber" }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Eng muhim portlar",
      body: "Quyidagilarni yodlash sizni ko'p muammodan qutqaradi.",
      points: [
        "22 SSH · 23 Telnet · 25 SMTP",
        "53 DNS",
        "80 HTTP · 443 HTTPS",
        "110 POP3 · 143 IMAP · 20/21 FTP",
      ],
    },
    {
      type: "quiz",
      question: "HTTPS standart portini ko'rsating.",
      options: ["80", "22", "443", "53"],
      answerIndex: 2,
      explanation: "HTTPS — 443. HTTP 80, SSH 22, DNS 53 portidan foydalanadi.",
    },
    {
      type: "learn",
      title: "TCP va UDP",
      body: "TCP ulanishni oldindan o'rnatadi va yetkazishni kafolatlaydi (veb, pochta). UDP ulanishsiz, tezroq, lekin kafolatsiz (DNS, video qo'ng'iroq). TCP ulanishi uch qadamli qo'l siqish bilan boshlanadi.",
      visual: {
        kind: "compare",
        columns: [
          { title: "TCP", tone: "cyan" },
          { title: "UDP", tone: "amber" },
        ],
        rows: [
          { label: "Ulanish", values: ["Oldindan: SYN → SYN-ACK → ACK", "Yo'q — darhol yuboradi"] },
          { label: "Kafolat", values: ["Tasdiq, qayta yuborish, tartib", "Yo'q: yo'qolgan paket — yo'qolgan"] },
          { label: "Tezlik", values: ["Biroz sekinroq", "Tezroq, kechikish kam"] },
          { label: "Misollar", values: ["Veb (HTTPS), pochta, SSH, fayl", "DNS, DHCP, video qo'ng'iroq, onlayn o'yin"] },
        ],
      },
    },
    {
      type: "quiz",
      question: "Parolni ochiq matnda yuboradigan Telnet o'rniga qaysi xavfsiz protokol ishlatiladi?",
      options: ["FTP", "SSH", "HTTP", "SMTP"],
      answerIndex: 1,
      explanation: "SSH (22-port) trafikni shifrlaydi, Telnet (23) esa shifrlamaydi.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: DNS so'rovi",
      prompt: "example.com uchun DNS so'rovini yuboradigan buyruqni yozing.",
      options: [
        { command: "nslookup example.com", os: "Hamma tizimda" },
        { command: "dig example.com", os: "Linux, macOS" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "DNS va HTTP javobini ko'ring",
      tasks: [
        "nslookup example.com ni bajaring va qaysi DNS server javob berganini yozib oling.",
        "curl -I https://example.com bilan saytning sarlavhalarini so'rang.",
        "Birinchi qatordan HTTP status kodini toping (200, 301, 404 ...).",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "nslookup example.com", note: "DNS serverdan example.com ning IP manzilini so'raydi va qaysi server javob berganini ko'rsatadi." },
          { command: "nslookup -type=mx gmail.com", note: "Domenning pochta serverlarini (MX yozuvlari) ko'rsatadi." },
          { command: "ipconfig /displaydns", note: "Kompyuter keshlagan DNS javoblari va ularning qolgan TTL'i.", os: "Windows" },
          { command: "curl -I https://example.com", note: "Saytdan faqat HTTP sarlavhalarini so'raydi (-I). Birinchi qatorda status kodi bo'ladi." },
        ],
      },
      expected: "Domen uchun IP manzil va javob bergan DNS server hamda «HTTP/... 200» kabi status qatori ko'rinadi.",
    },
    {
      type: "practice",
      title: "Portlar jadvalini yodlang",
      instructions: [
        "Qog'ozga yodingizdan yozing: 22, 23, 25, 53, 80, 110, 143, 443 va ularning protokollari.",
        "Xatolarni tuzating, yana yozing.",
        "Har kuni 3 marta, har gal vaqtni o'lchang.",
      ],
      seconds: 90,
    },
  ],
};
