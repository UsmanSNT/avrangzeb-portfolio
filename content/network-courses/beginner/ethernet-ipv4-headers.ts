import type { Lesson } from "../types";

export const ethernetIpv4Headers: Lesson = {
  id: "ethernet-ipv4-headers",
  title: "Ethernet kadri va IPv4 sarlavhasi",
  summary: "Paketning ichiga qaraymiz: kadr maydonlari, IPv4 sarlavhasi, TTL va router'dan o'tganda nima o'zgarishi. Wireshark bilan.",
  estimatedMinutes: 70,
  goals: [
    "Ethernet kadri va IPv4 sarlavhasining asosiy maydonlarini taniysiz",
    "Router'dan o'tganda qaysi maydonlar o'zgarishini tushuntirasiz",
    "Wireshark'da filtr bilan kerakli paketni topib, o'qiysiz",
  ],
  requires: "Wireshark (wireshark.org)",
  recap: [
    "Kadr: Destination MAC, Source MAC, EtherType, ma'lumot (46–1500 bayt), FCS.",
    "IPv4: TTL, Protocol (1 ICMP, 6 TCP, 17 UDP), manba va manzil IP.",
    "Har router'da MAC manzillar qayta yoziladi va TTL kamayadi; IP manzillar (NAT bo'lmasa) o'zgarmaydi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Paketni ochib ko'ramiz",
      body: "Oldingi darslarda qatlamlarni nazariy o'rgandingiz. Endi bitta haqiqiy ping paketini Wireshark'dagidek ochamiz. Har qator — bitta maydon, har blok — bitta qatlam sarlavhasi.",
      visual: {
        kind: "packet",
        layers: [
          {
            name: "Ethernet II",
            fields: [
              { name: "Destination", value: "aa:bb:cc:11:22:33 (router)" },
              { name: "Source", value: "00:1a:2b:3c:4d:5e (kompyuter)" },
              { name: "Type", value: "IPv4 (0x0800)", highlight: true },
            ],
          },
          {
            name: "Internet Protocol Version 4",
            fields: [
              { name: "Version", value: "4" },
              { name: "Header Length", value: "20 bytes" },
              { name: "Total Length", value: "84" },
              { name: "Time to Live", value: "64", highlight: true },
              { name: "Protocol", value: "ICMP (1)", highlight: true },
              { name: "Source Address", value: "192.168.1.20" },
              { name: "Destination Address", value: "8.8.8.8" },
            ],
          },
          {
            name: "Internet Control Message Protocol",
            fields: [
              { name: "Type", value: "8 (Echo (ping) request)" },
              { name: "Code", value: "0" },
              { name: "Sequence Number", value: "1" },
            ],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Ethernet kadri",
      body: "2-qatlam kadri bir xil tuzilishga ega. EtherType ichida qaysi protokol borligini aytadi.",
      points: [
        "Destination MAC (6 bayt) va Source MAC (6 bayt).",
        "EtherType: 0x0800 — IPv4, 0x0806 — ARP, 0x86DD — IPv6, 0x8100 — VLAN tegi.",
        "Ma'lumot: 46–1500 bayt (1500 — Ethernet MTU).",
        "FCS (4 bayt) — xato tekshiruvi; buzilgan kadr tashlanadi (CRC xatosi).",
      ],
      visual: {
        kind: "encap",
        frames: [
          {
            label: "Kadr tuzilishi",
            caption: "Oldida ikki MAC manzil va EtherType, o'rtada IP paket, oxirida FCS. Bloklar bayt o'lchamiga mutanosib emas — tartibga qarang.",
            blocks: [
              { id: "dst", text: "Manzil MAC · 6 B", tone: "cyan", size: 1.4 },
              { id: "src", text: "Manba MAC · 6 B", tone: "cyan", size: 1.4 },
              { id: "type", text: "Type · 2 B", tone: "violet", size: 1 },
              { id: "data", text: "Ma'lumot · 46–1500 B", tone: "green", size: 2.4 },
              { id: "fcs", text: "FCS · 4 B", tone: "blue", size: 1 },
            ],
          },
          {
            label: "Haqiqiy misol: ARP so'rovi",
            caption: "Broadcast ARP so'rovi: manzil MAC — hammasi FF (hammaga), EtherType 0x0806 — ichida ARP.",
            blocks: [
              { id: "dst", text: "ff:ff:ff:ff:ff:ff", tone: "amber", size: 1.4 },
              { id: "src", text: "3c:52:82:1a:9f:01", tone: "cyan", size: 1.4 },
              { id: "type", text: "0x0806", tone: "violet", size: 1 },
              { id: "data", text: "ARP: 192.168.1.1 kimda?", tone: "green", size: 2.4 },
              { id: "fcs", text: "FCS", tone: "blue", size: 1 },
            ],
          },
          {
            label: "Haqiqiy misol: veb-sahifa",
            caption: "Oddiy unicast kadr: manzil MAC — router, EtherType 0x0800 — ichida IPv4 paket.",
            blocks: [
              { id: "dst", text: "00:1a:2b:3c:4d:5e", tone: "cyan", size: 1.4 },
              { id: "src", text: "3c:52:82:1a:9f:01", tone: "cyan", size: 1.4 },
              { id: "type", text: "0x0800", tone: "violet", size: 1 },
              { id: "data", text: "IPv4 paket", tone: "green", size: 2.4 },
              { id: "fcs", text: "FCS", tone: "blue", size: 1 },
            ],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Kadrdagi EtherType 0x0806 bo'lsa, ichida nima bor?",
      options: ["IPv4 paket", "ARP xabari", "IPv6 paket", "VLAN tegi"],
      answerIndex: 1,
      explanation: "0x0806 — ARP. IPv4 — 0x0800, IPv6 — 0x86DD.",
    },
    {
      type: "input",
      question: "Standart Ethernet kadrida ma'lumot qismining maksimal hajmi (MTU) necha bayt?",
      answers: ["1500"],
      hint: "Tunnel darsida ham shu son tilga olinadi.",
      explanation: "1500 bayt. Undan katta IP paketlar bo'linadi (fragmentatsiya) yoki tashlanadi.",
      placeholder: "Bayt",
    },
    {
      type: "learn",
      title: "IPv4 sarlavhasi",
      body: "IPv4 sarlavhasi kamida 20 bayt. Eng ko'p kerak bo'ladiganlari:",
      points: [
        "TTL — har router'da 1 ga kamayadi; 0 bo'lsa paket tashlanadi va ICMP «Time Exceeded» qaytadi.",
        "Protocol — ichidagi protokol: 1 — ICMP, 6 — TCP, 17 — UDP, 89 — OSPF.",
        "Source / Destination — manba va manzil IP.",
        "Flags (DF — bo'lmasin) va Fragment Offset — katta paketlarni bo'lish uchun.",
        "Header Checksum — sarlavha butunligi.",
      ],
      visual: {
        kind: "header",
        title: "IPv4 sarlavhasi — 20 bayt (opsiyalarsiz)",
        rowBits: 32,
        fields: [
          { name: "Version", short: "Ver", bits: 4, detail: "Protokol versiyasi: IPv4 uchun doim 4." },
          { name: "IHL", bits: 4, detail: "Sarlavha uzunligi 32 bitlik so'zlarda. Odatda 5, ya'ni 20 bayt." },
          { name: "DSCP", bits: 6, detail: "Trafik ustuvorligi (QoS). Masalan, ovoz uchun EF = 46." },
          { name: "ECN", short: "E", bits: 2, detail: "Tiqilish haqida paketni tashlamasdan xabar berish." },
          { name: "Total Length", bits: 16, detail: "Butun paket uzunligi baytlarda (sarlavha + ma'lumot), ko'pi bilan 65 535." },
          { name: "Identification", bits: 16, detail: "Bo'laklangan (fragment) paket qismlarini bir-biriga bog'laydigan raqam." },
          { name: "Flags", short: "Flg", bits: 3, detail: "DF — «bo'lma» (Don't Fragment), MF — «yana bo'lak bor» (More Fragments)." },
          { name: "Fragment Offset", short: "Offset", bits: 13, detail: "Bo'lak asl paketning qayeridan boshlanadi (8 baytlik birliklarda)." },
          {
            name: "TTL",
            bits: 8,
            tone: "amber",
            detail: "Har router 1 ga kamaytiradi. 0 bo'lsa, paket tashlanadi va ICMP «Time Exceeded» qaytadi — halqalardan himoya.",
          },
          { name: "Protocol", short: "Proto", bits: 8, tone: "amber", detail: "Ichida nima bor: 1 — ICMP, 6 — TCP, 17 — UDP, 89 — OSPF." },
          { name: "Header Checksum", short: "Checksum", bits: 16, detail: "Faqat sarlavha butunligini tekshiradi; TTL o'zgargani uchun har router'da qayta hisoblanadi." },
          { name: "Source Address", bits: 32, tone: "cyan", detail: "Manba IP: paketni kim yubordi. Yo'lda o'zgarmaydi (NAT bo'lmasa)." },
          { name: "Destination Address", bits: 32, tone: "cyan", detail: "Manzil IP: paket kimga boradi. Router'lar aynan shu maydonga qarab yo'l tanlaydi." },
        ],
      },
    },
    {
      type: "quiz",
      question: "IPv4 sarlavhasida Protocol = 6. Ichida nima bor?",
      options: ["ICMP", "TCP", "UDP", "OSPF"],
      answerIndex: 1,
      explanation: "6 — TCP, 17 — UDP, 1 — ICMP, 89 — OSPF.",
    },
    {
      type: "learn",
      title: "TTL boshlang'ich qiymatlari",
      body: "Har operatsion tizim paketni o'z TTL qiymati bilan yuboradi. Javobdagi TTL'ga qarab, manba qanday tizim ekanini va qancha router o'tilganini taxmin qilish mumkin.",
      terminal: ["Linux / macOS  — 64", "Windows        — 128", "Cisco IOS      — 255", "", "Javob TTL=117 → ehtimol 128 dan boshlangan, 11 ta router o'tgan"],
    },
    {
      type: "input",
      question: "Linux serverdan kelgan javobda TTL=58. Paket yo'lda nechta router'dan o'tgan?",
      answers: ["6"],
      hint: "Linux 64 dan boshlaydi.",
      explanation: "64 − 58 = 6 ta router.",
      placeholder: "Son",
    },
    {
      type: "learn",
      title: "Router'dan o'tganda nima o'zgaradi?",
      body: "Bu — eng muhim tushunchalardan biri. Har router kadrni ochadi, IP paketni ko'radi va yangi kadrga solib keyingi qo'shniga yuboradi.",
      points: [
        "Manba va manzil MAC — har qadamda yangi (shu kanaldagi qurilmalarniki).",
        "TTL — 1 ga kamayadi, shu sababli checksum qayta hisoblanadi.",
        "Manba va manzil IP — o'zgarmaydi (NAT bo'lmasa).",
      ],
      visual: {
        kind: "flow",
        title: "Paket ikki router orqali serverga boradi: har qadamda kadr yangilanadi",
        nodes: [
          { id: "pc", label: "PC", device: "pc", at: [0, 0], sub: "MAC aa:aa" },
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "r2", label: "R2", device: "router", at: [2, 0] },
          { id: "srv", label: "Server", device: "server", at: [3, 0], sub: "MAC bb:bb" },
        ],
        links: [
          { a: "pc", b: "r1" },
          { a: "r1", b: "r2" },
          { a: "r2", b: "srv" },
        ],
        frames: [
          {
            caption: "1-kanal: PC kadrni R1 ga yuboradi. Manzil MAC — R1 niki, manzil IP esa serverniki.",
            packets: [{ path: ["pc", "r1"], label: "Kadr 1" }],
            table: {
              title: "Kadr va paket sarlavhasi",
              rows: ["Manba MAC: aa:aa (PC)", "Manzil MAC: 11:11 (R1)", "Manba IP: 192.168.1.10", "Manzil IP: 8.8.8.8", "TTL: 128"],
            },
          },
          {
            caption: "R1 kadrni ochdi, paketni yangi kadrga soldi: MAC'lar va TTL o'zgardi (yashil). IP manzillar o'sha-o'sha.",
            packets: [{ path: ["r1", "r2"], label: "Kadr 2" }],
            table: {
              title: "Kadr va paket sarlavhasi",
              rows: ["Manba MAC: 12:12 (R1)", "Manzil MAC: 21:21 (R2)", "Manba IP: 192.168.1.10", "Manzil IP: 8.8.8.8", "TTL: 127"],
            },
          },
          {
            caption: "R2 ham shunday qiladi. Server oxirgi kadrni oladi: TTL ikki marta kamaygan, IP'lar boshidagidek.",
            packets: [{ path: ["r2", "srv"], label: "Kadr 3" }],
            table: {
              title: "Kadr va paket sarlavhasi",
              rows: ["Manba MAC: 22:22 (R2)", "Manzil MAC: bb:bb (Server)", "Manba IP: 192.168.1.10", "Manzil IP: 8.8.8.8", "TTL: 126"],
            },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Paket uchta router'dan o'tib serverga yetdi (NAT yo'q). Server ko'rgan paketning manba MAC manzili kimniki?",
      options: ["Dastlabki kompyuterniki", "Oxirgi router'ning serverga qaragan interfeysiniki", "Birinchi router'niki", "Serverning o'ziniki"],
      answerIndex: 1,
      explanation: "MAC manzil faqat bitta kanal ichida ma'noga ega. Server oxirgi router interfeysining MAC manzilini ko'radi, IP esa hamon kompyuterniki.",
    },
    {
      type: "quiz",
      question: "Shu paketda manba IP manzili kimniki?",
      options: ["Dastlabki kompyuterniki", "Oxirgi router'niki", "Birinchi router'niki", "DNS server'niki"],
      answerIndex: 0,
      explanation: "IP manzillar butun yo'l davomida o'zgarmaydi (NAT bo'lmasa). Shu sababli server kimga javob berishni biladi.",
    },
    {
      type: "lab",
      title: "Wireshark: filtrlash va o'qish",
      tasks: [
        "Wireshark'da tarmoq interfeysingizni tanlab, yozuvni boshlang.",
        "Terminalda ping 8.8.8.8 va nslookup example.com ni bajaring.",
        "Quyidagi filtrlarni navbat bilan yozib, har birida bitta paketni ochib o'qing.",
        "ICMP paketida TTL, Protocol va MAC manzillarni toping; javob paketidagi TTL bilan solishtiring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "icmp", note: "Faqat ping (echo request/reply) paketlari." },
          { command: "arp", note: "ARP so'rov va javoblari: kim gateway MAC'ini so'radi." },
          { command: "dns", note: "DNS so'rov va javobi: so'ralgan nom va qaytgan IP." },
          { command: "ip.addr == 8.8.8.8", note: "Shu manzil qatnashgan barcha paketlar." },
          { command: "tcp.port == 443", note: "HTTPS trafiki (brauzerda biror sayt oching)." },
        ],
      },
      expected: "Har filtr bo'yicha kamida bitta paket ochilgan; ping javobida TTL so'rovdagidan farq qiladi.",
    },
    {
      type: "practice",
      title: "Sarlavhani yoddan chizing",
      instructions: [
        "Qog'ozga Ethernet kadri va IPv4 sarlavhasining maydonlarini yoddan chizing.",
        "Router'dan o'tganda o'zgaradigan maydonlarni qizil bilan belgilang.",
        "Protocol raqamlari (1, 6, 17, 89) va EtherType'larni (0x0800, 0x0806, 0x86DD) yoniga yozing.",
      ],
      seconds: 180,
    },
  ],
};
