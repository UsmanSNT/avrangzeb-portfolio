import type { Lesson } from "../types";

export const networkSecurity: Lesson = {
  id: "network-security",
  title: "2-qatlam xavfsizligi",
  summary: "Tarmoq ichidan bo'ladigan hujumlar va switch'ni himoyalash: port security, DHCP snooping, DAI, AAA va 802.1X.",
  estimatedMinutes: 70,
  goals: [
    "MAC flooding, DHCP spoofing va ARP spoofing hujumlarini tushuntirasiz",
    "Port security va DHCP snooping'ni sozlaysiz",
    "Switch uchun xavfsizlik nazorat ro'yxatini tuzasiz",
  ],
  requires: "Cisco Packet Tracer",
  recap: [
    "Port security — portdagi MAC'lar sonini cheklaydi; standart buzilish rejimi shutdown.",
    "DHCP snooping — faqat ishonchli portdan DHCP javobiga ruxsat beradi.",
    "Ishlatilmaydigan portlar: shutdown + alohida «to'xtash» VLAN'i.",
  ],
  steps: [
    {
      type: "learn",
      title: "Xavf ichkaridan ham keladi",
      body: "Firewall tashqi hujumlardan himoya qiladi. Lekin ofisdagi har bir rozetka — tarmoqqa kirish nuqtasi. Kimdir o'z noutbukini yoki kichik router'ini ulasa, 2-qatlam himoyasisiz u ko'p narsa qila oladi.",
    },
    {
      type: "learn",
      title: "Asosiy hujumlar",
      body: "To'rtta klassik 2-qatlam hujumi.",
      points: [
        "MAC flooding — switch'ning MAC jadvalini soxta manzillar bilan to'ldirish; switch hamma portga kadr yubora boshlaydi.",
        "DHCP spoofing — soxta DHCP server o'zini gateway qilib beradi va trafikni o'zi orqali o'tkazadi.",
        "ARP spoofing — soxta ARP javoblari bilan gateway'ning MAC manzilini almashtirish.",
        "VLAN hopping — DTP yoki native VLAN orqali boshqa VLAN'ga o'tish.",
      ],
      visual: {
        kind: "flow",
        title: "ARP spoofing: hujumchi o'zini gateway qilib ko'rsatadi",
        nodes: [
          { id: "victim", label: "Xodim", device: "pc", at: [0, 0], sub: "192.168.1.20" },
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "gw", label: "Gateway", device: "router", at: [2, 0], sub: "192.168.1.1" },
          { id: "evil", label: "Hujumchi", device: "attacker", at: [1, 1], sub: "MAC ee:ee" },
        ],
        links: [
          { a: "victim", b: "sw" },
          { a: "sw", b: "gw" },
          { a: "sw", b: "evil" },
        ],
        frames: [
          {
            caption: "Odatda xodim trafigi to'g'ridan-to'g'ri gateway'ga boradi.",
            packets: [{ path: ["victim", "sw", "gw"], label: "Trafik" }],
            table: { title: "Xodimning ARP keshi", rows: ["192.168.1.1 → aa:bb:cc:11:22:33 (gateway)"] },
          },
          {
            caption: "Hujumchi so'ralmagan soxta ARP javoblari yuboradi: «192.168.1.1 — men, MAC ee:ee».",
            packets: [{ path: ["evil", "sw", "victim"], label: "Soxta ARP", tone: "red" }],
            table: { title: "Xodimning ARP keshi", rows: ["192.168.1.1 → ee:ee:ee:ee:ee:ee (hujumchi!)"] },
          },
          {
            caption: "Endi xodim trafigi avval hujumchiga boradi: u parollarni o'qib, paketni gateway'ga uzatadi (man-in-the-middle). Xodim hech narsani sezmaydi.",
            packets: [
              { path: ["victim", "sw", "evil"], label: "Trafik", tone: "amber" },
              { path: ["evil", "sw", "gw"], label: "Trafik", tone: "red", then: true },
            ],
            table: { title: "Xodimning ARP keshi", rows: ["192.168.1.1 → ee:ee:ee:ee:ee:ee (hujumchi!)"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Tarmoqda soxta DHCP server paydo bo'ldi. Eng xavfli oqibat nima?",
      options: [
        "Kompyuterlar soxta gateway oladi va trafik hujumchi orqali o'tadi",
        "Switch o'chib qoladi",
        "Wi-Fi tezligi oshadi",
        "Hech narsa bo'lmaydi",
      ],
      answerIndex: 0,
      explanation: "Hujumchi o'zini gateway qilib bersa, barcha trafik u orqali o'tadi (man-in-the-middle). DHCP snooping aynan shuning oldini oladi.",
    },
    {
      type: "learn",
      title: "Port security",
      body: "Port security portda nechta va qaysi MAC manzil bo'lishi mumkinligini cheklaydi. Sticky rejimida switch birinchi ulangan qurilmalarni o'zi eslab qoladi.",
      points: [
        "protect — begona kadrni jim tashlaydi.",
        "restrict — tashlaydi, logga yozadi va hisoblagichni oshiradi.",
        "shutdown — portni err-disabled holatiga o'tkazadi (standart).",
      ],
      visual: {
        kind: "flow",
        title: "Port security: portga faqat ruxsat etilgan qurilma",
        nodes: [
          { id: "sw", label: "SW1", device: "switch", at: [1, 0] },
          { id: "pc", label: "Xodim kompyuteri", device: "pc", at: [0, 1], sub: "Fa0/3" },
          { id: "rogue", label: "Begona noutbuk", device: "attacker", at: [2, 1], sub: "Fa0/7" },
        ],
        links: [
          { a: "sw", b: "pc" },
          { a: "sw", b: "rogue" },
        ],
        frames: [
          {
            caption: "Sticky rejimi: switch Fa0/3 ga birinchi ulangan kompyuter MAC'ini o'zi eslab qoladi.",
            packets: [{ path: ["pc", "sw"], label: "Kadr", tone: "green" }],
            table: { title: "port-security", rows: ["Fa0/3: 00:1a:2b:3c:4d:5e (sticky) ✓"] },
          },
          {
            caption: "Kimdir Fa0/7 dagi kompyuterni uzib, o'z noutbukini uladi. MAC ruxsat etilganlar ro'yxatida yo'q.",
            packets: [{ path: ["rogue", "sw"], label: "Kadr", tone: "red", drop: true }],
            table: { title: "port-security", rows: ["Fa0/3: 00:1a:2b:3c:4d:5e (sticky) ✓", "Fa0/7: begona MAC → violation"] },
          },
          {
            caption: "shutdown rejimida port err-disabled holatiga o'tadi — begona qurilma tarmoqqa kira olmaydi, administrator xabar oladi.",
            blocked: [["sw", "rogue"]],
            focus: ["sw"],
            table: { title: "port-security", rows: ["Fa0/3: 00:1a:2b:3c:4d:5e (sticky) ✓", "Fa0/7: err-disabled (psecure-violation)"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Port security'ning standart buzilish rejimi qaysi?",
      options: ["protect", "restrict", "shutdown", "Rejim yo'q"],
      answerIndex: 2,
      explanation: "Standart rejim shutdown: port err-disabled bo'ladi va uni administrator qayta yoqishi kerak.",
    },
    {
      type: "cli",
      title: "Port security'ni sozlang",
      scenario: "SW1 ning Fa0/5 portiga xodim kompyuteri va IP telefon ulanadi. Portda 2 tadan ortiq qurilma bo'lmasin; begona qurilma logga yozilsin, lekin port o'chmasin.",
      lines: [
        { prompt: "SW1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "Fa0/5 interfeysiga kiring.", accept: ["interface fastEthernet0/5"], explain: "(config-if)#." },
        { prompt: "SW1(config-if)#", task: "Portni access rejimiga o'tkazing.", accept: ["switchport mode access"], explain: "Port security faqat access yoki trunk rejimi aniq belgilangan portda yoqiladi." },
        { prompt: "SW1(config-if)#", task: "Port security'ni yoqing.", accept: ["switchport port-security"], explain: "Standart: 1 ta MAC, buzilishda shutdown." },
        { prompt: "SW1(config-if)#", task: "Maksimal MAC sonini 2 qiling.", accept: ["switchport port-security maximum 2"], explain: "Kompyuter va IP telefon uchun." },
        { prompt: "SW1(config-if)#", task: "Ulangan MAC'larni avtomatik eslab qolishni (sticky) yoqing.", accept: ["switchport port-security mac-address sticky"], explain: "Birinchi 2 ta MAC running-config'ga yoziladi." },
        { prompt: "SW1(config-if)#", task: "Buzilish rejimini restrict qiling.", accept: ["switchport port-security violation restrict"], explain: "Begona kadrlar tashlanadi va logga yoziladi, port esa ishlashda davom etadi." },
        { prompt: "SW1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "SW1#." },
        {
          prompt: "SW1#",
          task: "Fa0/5 port security holatini ko'ring.",
          accept: ["show port-security interface fastEthernet0/5"],
          explain: "Secure-up — port himoyalangan va ishlamoqda.",
          output: [
            "Port Security              : Enabled",
            "Port Status                : Secure-up",
            "Violation Mode             : Restrict",
            "Maximum MAC Addresses      : 2",
            "Sticky MAC Addresses       : 1",
            "Security Violation Count   : 0",
          ],
        },
      ],
    },
    {
      type: "learn",
      title: "DHCP snooping",
      body: "Switch portlarni ikki turga bo'ladi: ishonchli (haqiqiy DHCP serverga yoki router'ga qaragan uplink) va ishonchsiz (foydalanuvchilar). Ishonchsiz portdan kelgan DHCP Offer/Ack tashlanadi. Shu bilan birga switch «qaysi MAC qaysi IP oldi» jadvalini tuzadi.",
      visual: {
        kind: "flow",
        title: "DHCP snooping: ishonchsiz portdan kelgan Offer tashlanadi",
        nodes: [
          { id: "pc", label: "Xodim", device: "pc", at: [0, 1] },
          { id: "sw", label: "SW1", device: "switch", at: [1, 1] },
          { id: "dhcp", label: "Haqiqiy DHCP", device: "server", at: [2, 0], sub: "trusted" },
          { id: "evil", label: "Soxta DHCP", device: "attacker", at: [2, 2], sub: "untrusted" },
        ],
        links: [
          { a: "pc", b: "sw" },
          { a: "sw", b: "dhcp", label: "trust" },
          { a: "sw", b: "evil" },
        ],
        frames: [
          {
            caption: "Xodim kompyuteri Discover yubordi — u hammaga, jumladan soxta serverga ham yetadi.",
            packets: [
              { path: ["pc", "sw", "dhcp"], label: "Discover", tone: "amber" },
              { path: ["pc", "sw", "evil"], label: "Discover", tone: "amber" },
            ],
          },
          {
            caption: "Soxta server o'zini gateway qilib Offer yuboradi — lekin u ishonchsiz portda: switch uni tashlaydi.",
            packets: [{ path: ["evil", "sw"], label: "Offer (gw = hujumchi)", tone: "red", drop: true }],
          },
          {
            caption: "Ishonchli portdagi haqiqiy serverning Offer'i o'tadi. Switch «qaysi MAC qaysi IP oldi» jadvalini ham tuzadi — DAI keyin undan foydalanadi.",
            packets: [{ path: ["dhcp", "sw", "pc"], label: "Offer", tone: "green" }],
            table: { title: "DHCP snooping binding", rows: ["00:1a:2b:3c:4d:5e  192.168.1.20  VLAN 10  Fa0/3"] },
          },
        ],
      },
    },
    {
      type: "cli",
      title: "DHCP snooping'ni yoqing",
      scenario: "SW1 da VLAN 10 va 20 uchun DHCP snooping yoqing. Haqiqiy DHCP server (R1) Gi0/1 uplink orqasida.",
      lines: [
        { prompt: "SW1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "DHCP snooping'ni global yoqing.", accept: ["ip dhcp snooping"], explain: "Funksiya yoqildi, lekin hali hech bir VLAN'da ishlamaydi." },
        { prompt: "SW1(config)#", task: "Uni VLAN 10 va 20 da yoqing.", accept: ["ip dhcp snooping vlan 10,20"], explain: "Endi shu VLAN'larda barcha portlar ishonchsiz." },
        {
          prompt: "SW1(config)#",
          task: "Switch DHCP so'rovlariga option 82 qo'shmasin.",
          accept: ["no ip dhcp snooping information option"],
          explain: "DHCP server Cisco router bo'lsa, option 82 qo'shilgan so'rovlarni rad etishi mumkin — bu ko'p uchraydigan amaliy muammo.",
        },
        { prompt: "SW1(config)#", task: "Uplink Gi0/1 ga kiring.", accept: ["interface gigabitEthernet0/1"], explain: "Haqiqiy DHCP server shu tomonda." },
        { prompt: "SW1(config-if)#", task: "Portni ishonchli deb belgilang.", accept: ["ip dhcp snooping trust"], explain: "Faqat shu portdan kelgan DHCP javoblari o'tkaziladi." },
        { prompt: "SW1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "SW1#." },
        {
          prompt: "SW1#",
          task: "DHCP snooping holatini ko'ring.",
          accept: ["show ip dhcp snooping"],
          explain: "VLAN'lar va ishonchli port ro'yxatda.",
          output: [
            "Switch DHCP snooping is enabled",
            "DHCP snooping is configured on following VLANs:",
            "10,20",
            "Interface              Trusted    Rate limit (pps)",
            "GigabitEthernet0/1     yes        unlimited",
          ],
        },
      ],
    },
    {
      type: "learn",
      title: "DAI va qolgan himoya",
      body: "Dynamic ARP Inspection (ip arp inspection vlan 10,20) ARP javoblarini DHCP snooping jadvali bilan solishtiradi va soxtalarini tashlaydi. Uplink'larda ip arp inspection trust beriladi.",
      points: [
        "Ishlatilmaydigan portlar: shutdown va alohida VLAN (masalan, 999).",
        "Foydalanuvchi portlari: switchport mode access va switchport nonegotiate.",
        "Native VLAN — ishlatilmaydigan VLAN; VLAN 1 foydalanuvchilarga berilmaydi.",
      ],
      visual: {
        kind: "flow",
        title: "DAI soxta ARP javobini snooping jadvali bilan solishtirib tashlaydi",
        nodes: [
          { id: "victim", label: "Xodim", device: "pc", at: [0, 0], sub: "192.168.1.20" },
          { id: "sw", label: "SW1 · DAI", device: "switch", at: [1, 0] },
          { id: "gw", label: "Gateway", device: "router", at: [2, 0], sub: "192.168.1.1" },
          { id: "evil", label: "Hujumchi", device: "attacker", at: [1, 1], sub: "192.168.1.66" },
        ],
        links: [
          { a: "victim", b: "sw" },
          { a: "sw", b: "gw", label: "trust" },
          { a: "sw", b: "evil" },
        ],
        frames: [
          {
            caption: "Hujumchi yana soxta ARP yubordi: «192.168.1.1 — men».",
            packets: [{ path: ["evil", "sw"], label: "Soxta ARP", tone: "red" }],
            table: { title: "Snooping jadvali (Fa0/9)", rows: ["ee:ee:ee:ee:ee:ee → 192.168.1.66"] },
          },
          {
            caption: "Switch tekshiradi: bu portdagi MAC jadvalda 192.168.1.66 bilan bog'langan, 192.168.1.1 bilan emas. ARP tashlanadi va logga yoziladi.",
            packets: [{ path: ["evil", "sw"], label: "Soxta ARP", tone: "red", drop: true }],
            table: { title: "Snooping jadvali (Fa0/9)", rows: ["ee:ee:ee:ee:ee:ee → 192.168.1.66", "%SW_DAI-4-INVALID_ARP: Fa0/9, tashlandi"] },
          },
          {
            caption: "Xodimning trafigi gateway'ga to'g'ri ketishda davom etadi — hujum ishlamadi.",
            packets: [{ path: ["victim", "sw", "gw"], label: "Trafik", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Dynamic ARP Inspection ARP javobining haqiqiyligini qaysi ma'lumot bo'yicha tekshiradi?",
      options: ["DNS yozuvlari", "DHCP snooping jadvali", "OSPF marshrutlari", "NAT jadvali"],
      answerIndex: 1,
      explanation: "DAI DHCP snooping yig'gan «MAC ↔ IP ↔ port» jadvalidan foydalanadi. Shuning uchun DAI'dan oldin DHCP snooping yoqilishi kerak.",
    },
    {
      type: "cli",
      title: "Ishlatilmaydigan portlar va DAI",
      scenario: "SW1 da Fa0/13–24 portlari ishlatilmaydi. Ularni «to'xtash» VLAN'iga (999) o'tkazib o'chiring, so'ng VLAN 10 va 20 da DAI'ni yoqing (uplink — Gi0/1).",
      lines: [
        { prompt: "SW1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "VLAN 999 ni yarating.", accept: ["vlan 999"], explain: "(config-vlan)#." },
        { prompt: "SW1(config-vlan)#", task: "Unga PARKING nomini bering.", accept: ["name PARKING"], explain: "Ishlatilmaydigan portlar uchun VLAN — unda hech qanday xizmat yo'q." },
        { prompt: "SW1(config-vlan)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "SW1(config)#." },
        {
          prompt: "SW1(config)#",
          task: "Fa0/13 dan Fa0/24 gacha portlarni birga tanlang.",
          accept: ["interface range fastEthernet0/13 - 24", "interface range fastEthernet0/13-24"],
          explain: "(config-if-range)#.",
        },
        { prompt: "SW1(config-if-range)#", task: "Portlarni access rejimiga o'tkazing.", accept: ["switchport mode access"], explain: "DTP o'chadi — port trunk bo'lib qolmaydi." },
        { prompt: "SW1(config-if-range)#", task: "Ularni VLAN 999 ga biriktiring.", accept: ["switchport access vlan 999"], explain: "Kimdir portni yoqsa ham, foydalanuvchilar VLAN'iga tushmaydi." },
        { prompt: "SW1(config-if-range)#", task: "Portlarni o'chiring.", accept: ["shutdown"], explain: "Kabel ulansa ham tarmoqqa kirib bo'lmaydi." },
        { prompt: "SW1(config-if-range)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "VLAN 10 va 20 da DAI'ni yoqing.", accept: ["ip arp inspection vlan 10,20"], explain: "ARP javoblari DHCP snooping jadvali bilan solishtiriladi." },
        { prompt: "SW1(config)#", task: "Uplink Gi0/1 ga kiring.", accept: ["interface gigabitEthernet0/1"], explain: "Router va serverlar shu tomonda." },
        { prompt: "SW1(config-if)#", task: "Uplink'ni DAI uchun ishonchli deb belgilang.", accept: ["ip arp inspection trust"], explain: "Uplink'dan kelgan ARP'lar tekshirilmaydi — aks holda statik IP'li router ARP'lari tashlanardi." },
        { prompt: "SW1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "SW1#." },
        {
          prompt: "SW1#",
          task: "VLAN 10 dagi DAI holatini ko'ring.",
          accept: ["show ip arp inspection vlan 10"],
          explain: "DAI VLAN 10 da yoqilgan va faol.",
          output: [" Vlan     Configuration    Operation   ACL Match", " ----     -------------    ---------   ---------", "   10     Enabled          Active"],
        },
      ],
    },
    {
      type: "learn",
      title: "AAA: kim, nima, qachon",
      body: "Har qurilmada lokal foydalanuvchilar o'rniga markaziy server ishlatiladi: xodim ishdan ketsa, uni bitta joyda o'chirasiz.",
      points: [
        "Authentication — kimligini tekshirish.",
        "Authorization — nima qilishga ruxsat (masalan, faqat show buyruqlari).",
        "Accounting — kim, qachon, qaysi buyruqni bajargani yoziladi.",
        "RADIUS — UDP 1812/1813, faqat parolni shifrlaydi; tarmoqqa kirish (802.1X, Wi-Fi, VPN) uchun.",
        "TACACS+ — TCP 49, butun paketni shifrlaydi va AAA'ni alohida boshqaradi; tarmoq qurilmalarini boshqarish uchun.",
      ],
      visual: {
        kind: "sequence",
        actors: ["Administrator", "Switch", "TACACS+ server"],
        messages: [
          { from: 0, to: 1, label: "SSH: login ali", note: "Administrator switch'ga SSH orqali kiryapti." },
          {
            from: 1,
            to: 2,
            label: "Authentication: ali kimligini tekshiring",
            note: "Switch parolni o'zida emas, markaziy serverda tekshiradi. Xodim ketsa — bitta joyda o'chiriladi.",
          },
          { from: 2, to: 1, label: "Ruxsat · faqat show buyruqlari", note: "Authorization: ali kirishi mumkin, lekin faqat ko'rish huquqi bilan." },
          { from: 1, to: 2, label: "Accounting: 09:42 ali — show run", note: "Accounting: kim, qachon, qaysi buyruqni bajargani markazda yozib boriladi." },
        ],
      },
    },
    {
      type: "quiz",
      question: "Muhandislarning router'larga kirishini va har bir bajargan buyrug'ini markazda yozib borish kerak. Qaysi protokol mosroq?",
      options: ["RADIUS", "TACACS+", "SNMPv2c", "DHCP"],
      answerIndex: 1,
      explanation: "TACACS+ har buyruqni alohida avtorizatsiya qilib, accounting'ga yoza oladi va butun paketni shifrlaydi.",
    },
    {
      type: "learn",
      title: "802.1X: portda autentifikatsiya",
      body: "Kompyuter switch portiga ulanganda, switch uning login yoki sertifikatini RADIUS serverga yuboradi. Tasdiqlanmaguncha port faqat autentifikatsiya trafigini o'tkazadi. Server foydalanuvchiga qarab VLAN ham tayinlashi mumkin.",
      visual: {
        kind: "sequence",
        actors: ["Kompyuter", "Switch", "RADIUS server"],
        messages: [
          { from: 0, to: 1, label: "EAP: login yoki sertifikat" },
          { from: 1, to: 2, label: "RADIUS Access-Request" },
          { from: 2, to: 1, label: "Access-Accept (+ VLAN 10)" },
          { from: 1, to: 0, label: "Port ochildi" },
        ],
      },
    },
    {
      type: "lab",
      title: "Packet Tracer: soxta DHCP serverni to'xtating",
      tasks: [
        "2-bosqich ofis laboratoriyasini oching. Foydalanuvchi portiga ikkinchi router ulang va unda boshqa tarmoq bilan DHCP pool yarating — bu «hujumchi».",
        "PC'da DHCP'ni yangilang: u qaysi serverdan manzil oldi?",
        "SW1 da DHCP snooping'ni sozlang (uplink — trust).",
        "PC'da DHCP'ni qayta yangilang va natijani solishtiring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "ipconfig /renew", note: "PC'da: manzilni qayta so'raydi. Hujumdan oldin soxta gateway kelishi mumkin." },
          { command: "show ip dhcp snooping binding", note: "Switch'da: qaysi MAC qaysi IP olganini ko'rsatadi." },
        ],
      },
      expected: "Snooping yoqilgach, PC faqat haqiqiy R1 dan manzil oladi; soxta server javoblari switch'da tashlanadi.",
    },
    {
      type: "practice",
      title: "Switch xavfsizlik ro'yxati",
      instructions: [
        "Har yangi switch uchun 10 bandli nazorat ro'yxatini yozing (SSH, parollar, ishlatilmaydigan portlar, port security, DHCP snooping, DAI, native VLAN, CDP, saqlash...).",
        "Har band yoniga uni tekshiradigan show buyrug'ini yozing.",
        "Ro'yxatni 2-bosqich ofis laboratoriyangizga qo'llab chiqing.",
      ],
    },
  ],
};
