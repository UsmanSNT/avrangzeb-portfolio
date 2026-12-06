import type { Lesson } from "../types";

export const monitoring: Lesson = {
  id: "monitoring",
  title: "Monitoring, loglar va vaqt",
  summary: "Muammoni foydalanuvchidan oldin bilish: Syslog, NTP, SNMPv3, baseline, CPU tahlili va NetFlow.",
  estimatedMinutes: 65,
  goals: [
    "Syslog darajalarini yoddan bilasiz",
    "Qurilmani markaziy Syslog va NTP serverga ulaysiz",
    "SNMPv3'ni sozlab, CPU va kanal yuklamasini tahlil qilasiz",
  ],
  requires: "Cisco Packet Tracer",
  recap: [
    "Syslog darajalari 0–7: Emergency, Alert, Critical, Error, Warning, Notification, Informational, Debugging.",
    "To'g'ri vaqt (NTP)siz loglarni solishtirib bo'lmaydi.",
    "SNMPv2c paroli ochiq; SNMPv3 autentifikatsiya va shifrlash beradi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Foydalanuvchidan oldin bilish",
      body: "Yaxshi tarmoq jamoasi muammoni foydalanuvchi qo'ng'iroq qilishidan oldin biladi. Buning uchun qurilmalar o'z hodisalarini markaziy serverga yuboradi, monitoring tizimi esa ularning holatini doimiy so'rab turadi.",
      visual: {
        kind: "flow",
        title: "Monitoring tizimi qurilmalarni so'raydi, hodisalarni qabul qiladi va navbatchini ogohlantiradi",
        nodes: [
          { id: "mon", label: "Monitoring", device: "server", at: [1, 0] },
          { id: "admin", label: "Navbatchi", device: "phone", at: [2, 0] },
          { id: "r1", label: "R1", device: "router", at: [0, 1] },
          { id: "sw", label: "SW1", device: "switch", at: [1, 1] },
          { id: "fw", label: "Firewall", device: "firewall", at: [2, 1] },
        ],
        links: [
          { a: "mon", b: "r1" },
          { a: "mon", b: "sw" },
          { a: "mon", b: "fw" },
          { a: "mon", b: "admin", medium: "wireless" },
        ],
        frames: [
          {
            caption: "Monitoring har daqiqada qurilmalardan CPU, xotira va trafikni so'raydi (SNMP).",
            packets: [
              { path: ["mon", "r1"], label: "SNMP GET", tone: "violet" },
              { path: ["mon", "sw"], label: "SNMP GET", tone: "violet" },
              { path: ["mon", "fw"], label: "SNMP GET", tone: "violet" },
            ],
          },
          {
            caption: "SW1 da uplink porti o'chdi — switch o'zi darhol xabar yuboradi (syslog va SNMP trap).",
            packets: [{ path: ["sw", "mon"], label: "LINK DOWN", tone: "red" }],
            table: { title: "Hodisalar", rows: ["09:14:02 SW1 %LINK-3-UPDOWN Gi0/1 down"] },
          },
          {
            caption: "Monitoring navbatchiga ogohlantirish yuboradi — foydalanuvchilar qo'ng'iroq qilishidan oldin.",
            packets: [{ path: ["mon", "admin"], label: "Ogohlantirish", tone: "amber" }],
            table: { title: "Hodisalar", rows: ["09:14:02 SW1 %LINK-3-UPDOWN Gi0/1 down", "09:14:05 → navbatchiga xabar yuborildi"] },
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Syslog darajalari",
      body: "Har log xabarining 0 dan 7 gacha darajasi bor. Raqam qanchalik kichik bo'lsa, xabar shunchalik jiddiy. Yodlash uchun ibora: «Every Awesome Cisco Engineer Will Need Ice cream Daily».",
      visual: {
        kind: "stack",
        layers: [
          { label: "0 · Emergency", note: "Tizim ishlamaydi", accent: true },
          { label: "1 · Alert", note: "Darhol chora kerak", accent: true },
          { label: "2 · Critical", note: "Jiddiy holat", accent: true },
          { label: "3 · Error", note: "Xato" },
          { label: "4 · Warning", note: "Ogohlantirish" },
          { label: "5 · Notification", note: "Oddiy, lekin muhim (interfeys up/down)" },
          { label: "6 · Informational", note: "Ma'lumot" },
          { label: "7 · Debugging", note: "Nosozlik tuzatish xabarlari" },
        ],
      },
    },
    {
      type: "order",
      title: "Darajalarni tartiblang",
      prompt: "0 dan 7 gacha tartibda bosing.",
      items: ["Emergency", "Alert", "Critical", "Error", "Warning", "Notification", "Informational", "Debugging"],
    },
    {
      type: "input",
      question: "logging trap warnings sozlansa, serverga eng ko'pi bilan qaysi darajagacha (raqam) xabarlar yuboriladi?",
      answers: ["4"],
      hint: "Tanlangan daraja va undan jiddiyroqlari (kichik raqamlar) yuboriladi.",
      explanation: "warnings = 4, demak 0–4 darajadagi xabarlar yuboriladi.",
      placeholder: "Raqam",
    },
    {
      type: "learn",
      title: "Vaqt — hamma narsaning asosi",
      body: "Nosozlik paytida bir nechta qurilma loglarini solishtirasiz. Agar soatlar har xil bo'lsa, voqealar ketma-ketligini tiklab bo'lmaydi. NTP barcha qurilmalarni bitta vaqt manbaiga moslaydi. Sertifikatlar va autentifikatsiya ham to'g'ri vaqtni talab qiladi.",
      visual: {
        kind: "flow",
        title: "NTP barcha qurilmalar soatini bitta manbaga moslaydi",
        nodes: [
          { id: "ntp", label: "NTP server", device: "server", at: [1, 0] },
          { id: "r1", label: "R1", device: "router", at: [0, 1] },
          { id: "sw", label: "SW1", device: "switch", at: [2, 1] },
        ],
        links: [
          { a: "ntp", b: "r1" },
          { a: "ntp", b: "sw" },
        ],
        frames: [
          {
            caption: "Soatlar har xil: loglarga ko'ra SW1 dagi xato R1 dagi uzilishdan 20 daqiqa OLDIN bo'lgan. Bu chalg'itadi.",
            focus: ["r1", "sw"],
            table: { title: "Loglar", rows: ["R1   09:14:02  Gi0/0 down", "SW1  08:52:40  Gi0/1 err-disabled"] },
          },
          {
            caption: "NTP yoqildi: qurilmalar vaqtni bitta serverdan olishadi.",
            packets: [
              { path: ["ntp", "r1"], label: "NTP", tone: "violet" },
              { path: ["ntp", "sw"], label: "NTP", tone: "violet" },
            ],
          },
          {
            caption: "Endi voqealar to'g'ri tartibda: avval SW1 porti o'chdi, 2 soniyadan keyin R1 dagi kanal uzildi. Sabab topildi.",
            table: { title: "Loglar", rows: ["SW1  09:14:00  Gi0/1 err-disabled", "R1   09:14:02  Gi0/0 down"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Nega barcha tarmoq qurilmalarida NTP sozlanadi?",
      options: [
        "Internet tezligi oshishi uchun",
        "Turli qurilmalar loglarini aniq vaqt bo'yicha solishtirish uchun",
        "DHCP ishlashi uchun",
        "VLAN yaratish uchun",
      ],
      answerIndex: 1,
      explanation: "Bir xil vaqt bo'lmasa, qaysi hodisa birinchi bo'lganini aniqlab bo'lmaydi.",
    },
    {
      type: "cli",
      title: "R1 ni Syslog va NTP serverga ulang",
      scenario: "Monitoring serveri 192.168.1.50 (Syslog), vaqt serveri 192.168.1.10 (NTP). Serverga faqat warning va jiddiyroq xabarlar ketsin.",
      lines: [
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "R1(config)#." },
        {
          prompt: "R1(config)#",
          task: "Loglarga millisekundgacha aniq sana va vaqt qo'shilsin.",
          accept: ["service timestamps log datetime msec"],
          explain: "Har log qatori aniq vaqt bilan boshlanadi.",
        },
        { prompt: "R1(config)#", task: "NTP server sifatida 192.168.1.10 ni ko'rsating.", accept: ["ntp server 192.168.1.10"], explain: "R1 soati shu serverga moslanadi." },
        { prompt: "R1(config)#", task: "Loglarni 192.168.1.50 serveriga yuboring.", accept: ["logging host 192.168.1.50", "logging 192.168.1.50"], explain: "Endi xabarlar markaziy serverda saqlanadi — router qayta yonsa ham yo'qolmaydi." },
        { prompt: "R1(config)#", task: "Serverga faqat warning (4) va jiddiyroq xabarlar ketsin.", accept: ["logging trap warnings", "logging trap 4"], explain: "0–4 darajalar yuboriladi." },
        { prompt: "R1(config)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "R1#." },
        {
          prompt: "R1#",
          task: "NTP holatini tekshiring.",
          accept: ["show ntp status"],
          explain: "Soat sinxronlangan. Stratum — vaqt manbaigacha bo'lgan «qadamlar» soni.",
          output: ["Clock is synchronized, stratum 3, reference is 192.168.1.10"],
        },
        {
          prompt: "R1#",
          task: "Logging sozlamalarini ko'ring.",
          accept: ["show logging"],
          explain: "Trap darajasi va server manzili ko'rinadi.",
          output: ["Syslog logging: enabled", "    Trap logging: level warnings", "        Logging to 192.168.1.50 (udp port 514)"],
        },
      ],
    },
    {
      type: "learn",
      title: "SNMP",
      body: "Monitoring tizimi qurilmalardan CPU, xotira, interfeys trafigi kabi ko'rsatkichlarni SNMP orqali so'raydi (UDP 161). Qurilma o'zi muhim hodisani trap sifatida yuborishi ham mumkin (UDP 162).",
      points: [
        "SNMPv2c — «community» paroli ochiq matnda yuboriladi.",
        "SNMPv3 — foydalanuvchi, autentifikatsiya va shifrlash (authPriv). Yangi tarmoqlarda faqat shu.",
      ],
      visual: {
        kind: "sequence",
        actors: ["Monitoring", "Switch"],
        messages: [
          { from: 0, to: 1, label: "GET ifInOctets (UDP 161)", note: "Monitoring so'raydi: interfeysdan qancha bayt kirdi?" },
          { from: 1, to: 0, label: "Javob: 1 234 567 890", note: "Switch hisoblagich qiymatini qaytaradi. Ikki so'rov orasidagi farqdan trafik tezligi hisoblanadi." },
          { from: 1, to: 0, label: "TRAP: Gi0/1 down (UDP 162)", note: "Trap'ni so'ralmasa ham switch o'zi yuboradi — muhim hodisa haqida darhol xabar." },
        ],
      },
    },
    {
      type: "quiz",
      question: "Qaysi SNMP versiyasi shifrlashni qo'llab-quvvatlaydi?",
      options: ["SNMPv1", "SNMPv2c", "SNMPv3", "Hech biri"],
      answerIndex: 2,
      explanation: "Faqat SNMPv3 autentifikatsiya va shifrlash beradi.",
    },
    {
      type: "cli",
      title: "SNMPv3 sozlang",
      scenario: "Monitoring serveri (192.168.1.50, Zabbix) R1 ni faqat SNMPv3 authPriv orqali so'rasin va trap'larni qabul qilsin.",
      lines: [
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "R1(config)#." },
        { prompt: "R1(config)#", task: "NMS nomli v3 guruh yarating (autentifikatsiya va shifrlash bilan).", accept: ["snmp-server group NMS v3 priv"], explain: "priv — authPriv darajasi: parolsiz yoki shifrlashsiz so'rovlar rad etiladi." },
        {
          prompt: "R1(config)#",
          task: "zabbix foydalanuvchisi: SHA bilan Auth2026Key, AES 128 bilan Priv2026Key.",
          accept: ["snmp-server user zabbix NMS v3 auth sha Auth2026Key priv aes 128 Priv2026Key"],
          explain: "Foydalanuvchi NMS guruhiga qo'shildi. Eslatma: v3 foydalanuvchilari running-config'da ko'rinmaydi.",
        },
        { prompt: "R1(config)#", task: "Trap'larni 192.168.1.50 ga v3 priv bilan yuboring.", accept: ["snmp-server host 192.168.1.50 version 3 priv zabbix"], explain: "Muhim hodisalar serverga shifrlangan holda yuboriladi." },
        { prompt: "R1(config)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "R1#." },
        {
          prompt: "R1#",
          task: "SNMP foydalanuvchilarini ko'ring.",
          accept: ["show snmp user"],
          explain: "SHA autentifikatsiya va AES-128 shifrlash — monitoring xavfsiz.",
          output: ["User name: zabbix", "Engine ID: 800000090300001A2B3C4D5E", "storage-type: nonvolatile        active", "Authentication Protocol: SHA", "Privacy Protocol: AES128", "Group-name: NMS"],
        },
      ],
    },
    {
      type: "learn",
      title: "Baseline va resurslar",
      body: "Ogohlantirish chegarasini to'g'ri qo'yish uchun avval «normal» holatni (baseline) bilish kerak: odatdagi CPU, xotira, kanal yuklamasi va xatolar soni. Normaldan keskin chetlanish — muammo belgisi.",
      points: [
        "show processes cpu sorted — CPU'ni eng ko'p sarflayotgan jarayonlar.",
        "show processes cpu history — oxirgi 60 soniya, 60 daqiqa va 72 soat grafigi.",
        "show memory statistics — bo'sh va band xotira.",
        "Odatiy chegaralar: CPU 5 daqiqa davomida 80% dan yuqori, kanal yuklamasi 70–80%, xatolar soni o'smoqda.",
      ],
    },
    {
      type: "quiz",
      question: "Router CPU'si har kecha soat 2:00 da 95% ga chiqadi, kunduzi esa 10%. Birinchi qadamingiz?",
      options: [
        "Router'ni almashtirish",
        "Shu vaqtda show processes cpu sorted natijasini olish va o'sha paytdagi rejali ishlarni (zaxira, skriptlar) tekshirish",
        "CPU monitoringini o'chirish",
        "IOS'ni darhol yangilash",
      ],
      answerIndex: 1,
      explanation: "Muntazam takrorlanadigan cho'qqi ko'pincha rejali ishdan. Avval dalil: qaysi jarayon va qachon.",
    },
    {
      type: "learn",
      title: "NetFlow: kanalni kim band qilmoqda?",
      body: "SNMP «kanal 95% band» deydi, lekin kim tomonidan ekanini aytmaydi. NetFlow har oqim haqida yozuv yuboradi: manba, manzil, portlar va baytlar soni. Kollektor (masalan, ntopng yoki Elastic) undan «eng ko'p trafik yaratganlar» ro'yxatini tuzadi.",
      visual: {
        kind: "flow",
        title: "NetFlow: router oqimlar haqida yozuvlarni kollektorga yuboradi",
        nodes: [
          { id: "users", label: "Ofis", device: "pc", at: [0, 0] },
          { id: "r1", label: "R1", device: "router", at: [1, 0] },
          { id: "net", label: "Internet", device: "cloud", at: [2, 0] },
          { id: "col", label: "Kollektor", device: "server", at: [1, 1] },
        ],
        links: [
          { a: "users", b: "r1" },
          { a: "r1", b: "net" },
          { a: "r1", b: "col" },
        ],
        frames: [
          {
            caption: "SNMP «kanal 95% band» deydi, lekin kim tomonidan — aytmaydi. Trafik oqmoqda.",
            packets: [
              { path: ["users", "r1", "net"], label: "Oqim 1" },
              { path: ["users", "r1", "net"], label: "Oqim 2", tone: "violet", then: true },
            ],
          },
          {
            caption: "R1 har oqim haqida yozuv yuboradi: manba, manzil, portlar va baytlar soni.",
            packets: [{ path: ["r1", "col"], label: "NetFlow", tone: "amber" }],
          },
          {
            caption: "Kollektor «eng ko'p trafik yaratganlar» ro'yxatini tuzadi — aybdor bir qarashda ko'rinadi.",
            focus: ["col"],
            table: { title: "Top talkers", rows: ["10.10.10.45 → cloud-backup:443   38 GB", "10.10.10.12 → video:443          4 GB", "10.10.10.30 → mail:993            0,2 GB"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "WAN kanali har kuni soat 14:00 da to'lib qoladi. Qaysi vosita aybdor kompyuter va ilovani ko'rsatadi?",
      options: ["Syslog", "NetFlow yoki sFlow", "NTP", "CDP"],
      answerIndex: 1,
      explanation: "NetFlow oqimlar darajasida ko'rsatadi: kim, kimga, qaysi port orqali va qancha.",
    },
    {
      type: "learn",
      title: "Monitoring vositalari",
      body: "Ish joyida quyidagilardan biriga duch kelasiz. Ularning g'oyasi bir xil: qurilmalarni so'rash, grafik chizish va chegara oshganda ogohlantirish.",
      points: [
        "Zabbix, LibreNMS, PRTG — tarmoq monitoringi.",
        "Grafana + Prometheus — grafik va panellar.",
        "NetFlow/sFlow — kanalni kim va nima bilan band qilayotganini ko'rsatadi.",
      ],
    },
    {
      type: "lab",
      title: "Packet Tracer: markaziy loglar",
      tasks: [
        "Tarmoqqa Server qo'shing (192.168.1.50); Services bo'limida SYSLOG va NTP'ni yoqing.",
        "Router'da yuqoridagi terminal mashqidagi sozlamalarni bajaring (NTP server ham shu server bo'lishi mumkin).",
        "Router'da biror interfeysni shutdown/no shutdown qiling.",
        "Server'ning SYSLOG bo'limida xabarlar paydo bo'lganini tekshiring.",
      ],
      expected: "Interfeys holati o'zgarganda server'da vaqt belgisi bilan xabar paydo bo'ladi.",
    },
    {
      type: "practice",
      title: "Ogohlantirish qoidalari",
      instructions: [
        "Kichik ofis uchun 6 ta ogohlantirish qoidasini yozing: nima kuzatiladi, chegara, kimga xabar boradi.",
        "Masalan: «Uplink interfeysi down — darhol, navbatchi muhandisga SMS».",
        "Har qoida yoniga uni yoqmaslik xavfini yozing (yolg'on ogohlantirishlar ham zararli).",
      ],
    },
  ],
};
