import type { Lesson } from "../types";

export const macArp: Lesson = {
  id: "mac-arp",
  title: "MAC manzil, Ethernet va ARP",
  summary: "Bir tarmoq ichida qurilmalar bir-birini qanday topadi. ARP jadvalini o'z ko'zingiz bilan ko'rasiz.",
  estimatedMinutes: 50,
  goals: [
    "MAC manzil nima ekanini va qanday ko'rinishini bilasiz",
    "ARP so'rov va javobining ishlashini tushuntirib bera olasiz",
    "arp -a bilan ARP jadvalini o'qiy olasiz",
  ],
  requires: "Terminal",
  recap: [
    "MAC — kartaning 48 bitli jismoniy manzili, LAN ichida ishlatiladi.",
    "ARP IP manzilni MAC ga aylantiradi: so'rov broadcast, javob unicast.",
    "FF:FF:FF:FF:FF:FF — broadcast MAC manzili.",
  ],
  steps: [
    {
      type: "learn",
      title: "MAC — kartaning «pasport raqami»",
      body: "IP manzil o'zgarishi mumkin (uy, ofis, kafe). MAC manzil esa tarmoq kartasiga ishlab chiqarishda yoziladi. U bitta LAN ichida kadrlarni to'g'ri qurilmaga yetkazish uchun ishlatiladi.",
    },
    {
      type: "learn",
      title: "MAC manzil ko'rinishi",
      body: "48 bit, ya'ni 6 bayt. O'n oltilik raqamlar bilan juft-juft yoziladi. Dastlabki 3 juftlik ishlab chiqaruvchini bildiradi (OUI).",
      terminal: ["00:1A:2B:3C:4D:5E", "|OUI  | qurilma|"],
      visual: {
        kind: "encap",
        frames: [
          {
            label: "48 bit = 6 bayt",
            caption: "Birinchi 3 bayt (OUI) — ishlab chiqaruvchi kodi; qolgan 3 bayt — shu kartaning o'z tartib raqami.",
            blocks: [
              { id: "oui", text: "OUI · 00:1A:2B", tone: "violet" },
              { id: "nic", text: "Qurilma · 3C:4D:5E", tone: "cyan" },
            ],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "MAC manzil necha bitdan iborat?",
      options: ["32", "48", "64", "128"],
      answerIndex: 1,
      explanation: "MAC manzil 48 bit (6 bayt). 32 bit IPv4 ga, 128 bit IPv6 ga tegishli.",
    },
    {
      type: "learn",
      title: "Muammo: IP bor, MAC yo'q",
      body: "A kompyuter B ga paket yubormoqchi. U B ning IP manzilini biladi, lekin kadr yuborish uchun MAC manzil kerak. Buni ARP (Address Resolution Protocol) hal qiladi.",
      visual: {
        kind: "flow",
        title: "ARP: A kompyuter B ning MAC manzilini topadi",
        nodes: [
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "a", label: "A", device: "pc", at: [0, 1], sub: "192.168.1.10" },
          { id: "b", label: "B", device: "pc", at: [1, 1], sub: "192.168.1.20" },
          { id: "c", label: "C", device: "pc", at: [2, 1], sub: "192.168.1.30" },
        ],
        links: [
          { a: "sw", b: "a" },
          { a: "sw", b: "b" },
          { a: "sw", b: "c" },
        ],
        frames: [
          {
            caption: "A ning ARP keshi bo'sh: B ning IP manzili ma'lum, MAC manzili esa yo'q.",
            focus: ["a"],
            table: { title: "A ning ARP keshi", rows: ["(bo'sh)"] },
          },
          {
            caption: "A broadcast so'rov yuboradi: «192.168.1.20 kimda? MAC'ingizni ayting».",
            packets: [{ path: ["a", "sw"], label: "ARP?", tone: "amber" }],
            table: { title: "A ning ARP keshi", rows: ["(bo'sh)"] },
          },
          {
            caption: "Switch broadcast'ni boshqa barcha portlarga tarqatadi: so'rovni B ham, C ham oladi.",
            packets: [
              { path: ["sw", "b"], label: "ARP?", tone: "amber" },
              { path: ["sw", "c"], label: "ARP?", tone: "amber" },
            ],
            table: { title: "A ning ARP keshi", rows: ["(bo'sh)"] },
          },
          {
            caption: "C uchun IP begona — jim turadi. B esa faqat A ga javob qaytaradi (unicast): «Men, MAC = bb:bb:bb:bb:bb:bb».",
            focus: ["b"],
            packets: [{ path: ["b", "sw", "a"], label: "ARP javob", tone: "green" }],
            table: { title: "A ning ARP keshi", rows: ["192.168.1.20 → bb:bb:bb:bb:bb:bb"] },
          },
          {
            caption: "A javobni keshga yozdi va endi kadrlarni to'g'ridan-to'g'ri B ga yuboradi — keyingi safar so'rov kerak emas.",
            packets: [{ path: ["a", "sw", "b"], label: "Ma'lumot" }],
            table: { title: "A ning ARP keshi", rows: ["192.168.1.20 → bb:bb:bb:bb:bb:bb"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "ARP so'rovi qanday yuboriladi?",
      options: ["Unicast", "Broadcast", "Faqat routerga", "Internet serveriga"],
      answerIndex: 1,
      explanation: "So'rov egasi noma'lum bo'lgani uchun hammaga (broadcast) yuboriladi. Javob esa faqat so'ragan qurilmaga (unicast) qaytadi.",
    },
    {
      type: "learn",
      title: "ARP keshi",
      body: "Olingan javoblar ARP jadvalida (keshda) bir muddat saqlanadi, shuning uchun har paketda so'rov takrorlanmaydi. Jadvalni terminalda ko'rish mumkin.",
      terminal: ["> arp -a", "Interface: 192.168.1.10", "  Internet Address   Physical Address", "  192.168.1.1        aa-bb-cc-11-22-33   dynamic"],
    },
    {
      type: "input",
      question: "Broadcast MAC manzilini yozing (hamma bit 1).",
      answers: ["ff:ff:ff:ff:ff:ff", "ff-ff-ff-ff-ff-ff", "ffff.ffff.ffff"],
      hint: "Har bayt 11111111 = FF. Jami 6 bayt.",
      explanation: "FF:FF:FF:FF:FF:FF — broadcast: kadr tarmoqdagi barcha hostlarga yuboriladi.",
      placeholder: "Masalan: 00:11:22:33:44:55",
    },
    {
      type: "learn",
      title: "Boshqa tarmoqqa: gateway'ning MAC'i",
      body: "Nishon boshqa subnetda bo'lsa, kompyuter uning MAC manzilini so'ramaydi — u boshqa tarmoqda va ARP broadcast u yerga yetmaydi. Kompyuter default gateway'ning MAC manzilini so'raydi va kadrni router'ga yuboradi. Paketdagi manzil IP esa serverniki bo'lib qoladi.",
      visual: {
        kind: "flow",
        title: "Internetdagi serverga borish uchun kompyuter gateway'ning MAC manzilini so'raydi",
        nodes: [
          { id: "pc", label: "PC", device: "pc", at: [0, 0], sub: "192.168.1.20" },
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "r", label: "Router", device: "router", at: [2, 0], sub: "192.168.1.1" },
          { id: "srv", label: "Server", device: "server", at: [3, 0], sub: "8.8.8.8" },
        ],
        links: [
          { a: "pc", b: "sw" },
          { a: "sw", b: "r" },
          { a: "r", b: "srv" },
        ],
        frames: [
          {
            caption: "8.8.8.8 boshqa tarmoqda. PC uning MAC'ini so'ramaydi — gateway (192.168.1.1) MAC'ini so'raydi.",
            packets: [{ path: ["pc", "sw", "r"], label: "ARP: .1.1?", tone: "amber" }],
            table: { title: "PC ning ARP keshi", rows: ["(bo'sh)"] },
          },
          {
            caption: "Router javob beradi: «192.168.1.1 menda, MAC = aa:bb:cc:11:22:33».",
            packets: [{ path: ["r", "sw", "pc"], label: "ARP javob", tone: "green" }],
            table: { title: "PC ning ARP keshi", rows: ["192.168.1.1 → aa:bb:cc:11:22:33"] },
          },
          {
            caption: "PC kadrni routerga yuboradi: manzil MAC — routerniki, ichidagi paketning manzil IP'si esa serverniki.",
            packets: [{ path: ["pc", "sw", "r"], label: "Kadr" }],
            table: {
              title: "Kadr sarlavhasi",
              rows: ["Manzil MAC: aa:bb:cc:11:22:33 (router)", "Manzil IP: 8.8.8.8 (server)"],
            },
          },
          {
            caption: "Router paketni yangi kadrga solib, keyingi tarmoqqa — serverga tomon yuboradi.",
            packets: [{ path: ["r", "srv"], label: "Paket", tone: "violet" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "PC 192.168.1.20/24 dan 8.8.8.8 ga ping qilinmoqda. PC'ning ARP jadvalida qaysi IP uchun yozuv paydo bo'ladi?",
      options: ["8.8.8.8", "192.168.1.1 (gateway)", "255.255.255.255", "DNS server"],
      answerIndex: 1,
      explanation: "Boshqa tarmoqdagi manzil uchun ARP so'ralmaydi; kadr gateway'ga yuboriladi, shuning uchun jadvalda gateway yozuvi bo'ladi.",
    },
    {
      type: "learn",
      title: "MAC turlari va ARP tafsilotlari",
      body: "Amalda yana bir nechta narsani bilish kerak.",
      points: [
        "Birinchi baytning eng kichik biti 1 bo'lsa — multicast MAC (masalan, 01:00:5E:...); hamma bitlar 1 — broadcast.",
        "ARP yozuvlari vaqt o'tib o'chadi (OS'ga qarab bir necha daqiqa; Cisco router'larda standart 4 soat).",
        "Gratuitous ARP — qurilma o'z IP'si haqida so'ralmagan holda e'lon qiladi: IP to'qnashuvini aniqlash yoki boshqalarning keshini yangilash uchun.",
        "IP to'qnashuvi: ikki qurilma bir IP'ni olsa, ARP jadvalida MAC almashib turadi va aloqa uzilib-uzilib ishlaydi.",
      ],
    },
    {
      type: "quiz",
      question: "Foydalanuvchi aloqasi uzilib-ulanib turibdi. Gateway'da arp jadvaliga qarasangiz, uning IP'si uchun MAC manzil vaqti-vaqti bilan boshqasiga almashmoqda. Sabab?",
      options: ["DNS xatosi", "Tarmoqda shu IP'ni ishlatayotgan ikkinchi qurilma bor (IP to'qnashuvi)", "Kabel toifasi past", "Switch MAC jadvali to'lgan"],
      answerIndex: 1,
      explanation: "Ikki qurilma bir IP bilan javob bersa, ARP yozuvi gohida biriga, gohida boshqasiga ishora qiladi. Statik manzillarni DHCP pool'idan istisno qilish kerak.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: ARP jadvali",
      prompt: "ARP jadvalini ko'rsatadigan buyruqni yozing (Windows yoki Linux).",
      options: [
        { command: "arp -a", os: "Windows, macOS, Linux" },
        { command: "ip neigh", os: "Linux" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "ARP jadvalini kuzating",
      tasks: [
        "arp -a ni bajarib, hozirgi yozuvlarni ko'ring.",
        "Routeringizga ping qiling (gateway manzilini 1-darsdan oling).",
        "arp -a ni yana bajaring va gateway yozuvini toping.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "arp -a", note: "ARP jadvalidagi hozirgi yozuvlarni ko'rsatadi. Linux'da muqobili: ip neigh." },
          { command: "ping <gateway IP>", note: "Routerga paket yuboradi; shu paytda ARP jadvaliga router yozuvi tushadi. <gateway IP> o'rniga 1-darsdagi manzilni yozing." },
          { command: "arp -a", note: "Jadvalni qayta ko'rsatadi. Endi gateway IP'si va uning MAC manzili ko'rinadi." },
        ],
      },
      expected: "Gateway IP manzili yonida uning MAC manzili paydo bo'ladi yoki yangilanadi.",
    },
    {
      type: "practice",
      title: "ARP ni qog'ozda chizing",
      instructions: [
        "A va B kompyuterni chizing, orasida switch qo'ying.",
        "ARP so'rovini (broadcast) va javobini (unicast) strelkalar bilan ko'rsating.",
        "Har strelka yoniga «kim → kimga» deb yozing.",
      ],
    },
  ],
};
