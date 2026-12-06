import type { Lesson } from "../types";

export const wanVpn: Lesson = {
  id: "wan-vpn",
  title: "WAN, VPN va tunnellar",
  summary: "Filiallarni bog'lash: WAN turlari, site-to-site va remote-access VPN, IPsec sozlash, VPN va NAT tuzog'i, GRE tunnel.",
  estimatedMinutes: 80,
  goals: [
    "WAN ulanish turlari va SD-WAN g'oyasini tushuntirasiz",
    "Site-to-site IPsec VPN'ni sozlab, tekshirasiz",
    "GRE tunnel sozlab, uning ustidan OSPF ishlatasiz",
  ],
  requires: "Cisco Packet Tracer; 2-bosqichdagi OSPF darsi",
  recap: [
    "Site-to-site VPN — ofisni ofisga, remote-access — xodimni ofisga ulaydi.",
    "IPsec: IKE 1-faza xavfsiz kanal quradi, 2-faza ma'lumot uchun SA'larni kelishadi.",
    "GRE shifrlamaydi; amalda u IPsec ichida ishlatiladi.",
  ],
  steps: [
    {
      type: "learn",
      title: "WAN — uzoq masofadagi bog'lanish",
      body: "Kompaniyaning Toshkentdagi bosh ofisi va Samarqanddagi filiali bitta tarmoqdek ishlashi kerak. Ularni bog'lashning bir necha yo'li bor.",
      points: [
        "Internet (optika, kabel) — arzon, lekin sifat kafolatsiz.",
        "Ajratilgan kanal yoki MPLS — provayderning yopiq tarmog'i, sifat kafolatli, qimmat.",
        "4G/5G — zaxira kanal sifatida.",
        "SD-WAN — bir nechta kanalni birlashtirib, trafikni markazdan siyosat bo'yicha boshqaradi.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "Internet", tone: "cyan" },
          { title: "MPLS / ajratilgan", tone: "violet" },
          { title: "4G/5G", tone: "amber" },
          { title: "SD-WAN", tone: "green" },
        ],
        rows: [
          { label: "Narx", values: ["Arzon", "Qimmat", "O'rtacha, trafikka qarab", "Kanallarga qarab"] },
          { label: "Sifat", values: ["Kafolatsiz", "Kafolatli (SLA)", "O'zgaruvchan", "Bir nechta kanalni birlashtiradi"] },
          { label: "Qachon", values: ["Kichik filiallar", "Muhim ilovalar, bank tarmoqlari", "Zaxira kanal", "Ko'p filialli korxonalar"] },
        ],
      },
    },
    {
      type: "quiz",
      question: "SD-WAN nima qiladi?",
      options: [
        "Faqat Wi-Fi'ni boshqaradi",
        "Bir nechta WAN kanallarini birlashtirib, trafikni markaziy siyosat bo'yicha yo'naltiradi",
        "VLAN'larni yaratadi",
        "DNS'ni almashtiradi",
      ],
      answerIndex: 1,
      explanation: "SD-WAN internet, MPLS va LTE kabi kanallarni birga ishlatadi: masalan, video qo'ng'iroqni eng sifatli kanalga yuboradi.",
    },
    {
      type: "learn",
      title: "VPN turlari",
      body: "VPN — internet ustidan shifrlangan tunnel. Uning ikki asosiy turi bor.",
      points: [
        "Site-to-site — ofis router'i/firewall'i boshqa ofis bilan doimiy tunnel quradi. Foydalanuvchi buni sezmaydi.",
        "Remote-access — xodim noutbukidagi dastur orqali uydan ofisga ulanadi.",
      ],
      visual: {
        kind: "flow",
        title: "Site-to-site va remote-access VPN tunnellari",
        nodes: [
          { id: "hqpc", label: "HQ xodimi", device: "pc", at: [0, 0] },
          { id: "hq", label: "HQ router", device: "router", at: [1, 0] },
          { id: "br", label: "Filial router", device: "router", at: [3, 0] },
          { id: "brsrv", label: "Filial server", device: "server", at: [4, 0] },
          { id: "home", label: "Uydagi xodim", device: "laptop", at: [2, 1] },
        ],
        links: [
          { a: "hqpc", b: "hq" },
          { a: "hq", b: "br", medium: "tunnel", label: "site-to-site" },
          { a: "br", b: "brsrv" },
          { a: "home", b: "hq", medium: "tunnel", label: "remote" },
        ],
        frames: [
          {
            caption: "Site-to-site: ikki ofis router'lari orasida doimiy shifrlangan tunnel. Xodim buni sezmaydi — filial serveri xuddi qo'shni xonadagidek.",
            packets: [{ path: ["hqpc", "hq", "br", "brsrv"], label: "Shifrlangan", tone: "green" }],
          },
          {
            caption: "Remote-access: uydagi xodim noutbukidagi VPN dasturi orqali ofisga tunnel quradi.",
            packets: [{ path: ["home", "hq", "hqpc"], label: "Shifrlangan", tone: "green" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Xodim uydan turib ofis serveriga xavfsiz ulanishi kerak. Qaysi VPN?",
      options: ["Site-to-site", "Remote-access", "GRE", "VLAN"],
      answerIndex: 1,
      explanation: "Bitta foydalanuvchi qurilmasi ofisga ulanadi — bu remote-access VPN.",
    },
    {
      type: "learn",
      title: "IPsec qanday himoya qiladi",
      body: "IPsec to'rt narsani ta'minlaydi: maxfiylik (shifrlash, masalan AES), yaxlitlik (xesh, masalan SHA), autentifikatsiya (umumiy kalit yoki sertifikat) va qayta yuborishdan himoya. Kalitlarni IKE protokoli kelishadi.",
      visual: {
        kind: "encap",
        frames: [
          {
            label: "Asl paket",
            caption: "Ofisdan ofisga ketayotgan oddiy paket: ichki manzillar va ochiq ma'lumot.",
            blocks: [
              { id: "ip", text: "IP 10.10 → 10.20", tone: "cyan", size: 1.6 },
              { id: "tcp", text: "TCP", tone: "violet", size: 0.9 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 2 },
            ],
          },
          {
            label: "Shifrlash",
            caption: "IPsec asl paketni to'liq shifrlaydi (AES) va oxiriga yaxlitlik belgisini (SHA) qo'shadi — yo'lda hech kim o'qiy yoki o'zgartira olmaydi.",
            blocks: [
              { id: "esp", text: "ESP", tone: "amber", size: 0.9 },
              { id: "enc", text: "Shifrlangan asl paket", tone: "muted", size: 4.5 },
              { id: "auth", text: "Auth", tone: "amber", size: 0.9 },
            ],
          },
          {
            label: "Tunnel mode",
            caption: "Oldiga yangi IP sarlavha qo'shiladi: ofislarning ommaviy manzillari. Internet faqat shu tashqi sarlavhani ko'radi.",
            blocks: [
              { id: "newip", text: "Yangi IP 203.0.113.2 → 198.51.100.2", tone: "blue", size: 2.2 },
              { id: "esp", text: "ESP", tone: "amber", size: 0.9 },
              { id: "enc", text: "Shifrlangan asl paket", tone: "muted", size: 3 },
              { id: "auth", text: "Auth", tone: "amber", size: 0.9 },
            ],
          },
        ],
      },
    },
    {
      type: "order",
      title: "IPsec tunnel qanday quriladi",
      prompt: "Bosqichlarni tartiblang.",
      items: [
        "IKE 1-faza: tomonlar bir-birini autentifikatsiya qilib, xavfsiz boshqaruv kanalini quradi",
        "IKE 2-faza: ma'lumotlar uchun IPsec SA'lar kelishiladi",
        "Trafik shifrlanib, tunnel orqali yuboriladi",
        "Muddat tugaganda kalitlar yangilanadi",
      ],
    },
    {
      type: "learn",
      title: "GRE tunnel",
      body: "GRE — sodda tunnel: bir paketni boshqasining ichiga soladi. U multicast'ni ham tashiydi, shuning uchun uning ustidan OSPF ishlaydi. Lekin GRE shifrlamaydi — amalda «GRE over IPsec» ishlatiladi.",
      visual: {
        kind: "flow",
        title: "GRE tunnel: ikki router to'g'ridan-to'g'ri qo'shnidek, aslida esa internet orqali",
        nodes: [
          { id: "net", label: "Internet", device: "cloud", at: [1, 0] },
          { id: "hq", label: "HQ-R1", device: "router", at: [0, 1], sub: "172.16.0.1" },
          { id: "br", label: "BR-R1", device: "router", at: [2, 1], sub: "172.16.0.2" },
        ],
        links: [
          { a: "hq", b: "net", medium: "fiber" },
          { a: "net", b: "br", medium: "fiber" },
          { a: "hq", b: "br", medium: "tunnel", label: "Tunnel0" },
        ],
        frames: [
          {
            caption: "Jismonan paketlar internet orqali yuradi: GRE ularni ommaviy manzillar bilan yangi sarlavhaga o'raydi.",
            packets: [{ path: ["hq", "net", "br"], label: "GRE paket", tone: "violet" }],
          },
          {
            caption: "Router'lar uchun esa tunnel — oddiy kanal: 172.16.0.0/30 ichida ikki qo'shni. OSPF Hello (multicast) ham tunneldan bemalol o'tadi.",
            packets: [
              { path: ["hq", "br"], label: "OSPF Hello", tone: "green" },
              { path: ["br", "hq"], label: "OSPF Hello", tone: "green", then: true },
            ],
          },
          {
            caption: "Diqqat: GRE shifrlamaydi. Amalda tunnel IPsec bilan himoyalanadi — «GRE over IPsec».",
            focus: ["hq", "br"],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "GRE tunnel trafikni shifrlaydimi?",
      options: ["Ha, AES bilan", "Yo'q, shuning uchun IPsec bilan birga ishlatiladi", "Faqat TCP'ni", "Faqat OSPF'ni"],
      answerIndex: 1,
      explanation: "GRE faqat inkapsulyatsiya qiladi. Maxfiylik uchun uni IPsec ichiga olish kerak.",
    },
    {
      type: "cli",
      title: "HQ da GRE tunnel va OSPF",
      scenario: "HQ-R1 ning ommaviy manzili Gi0/1 da 203.0.113.2, filial router'iniki 198.51.100.2. Tunnel tarmog'i 172.16.0.0/30. Default marshrut allaqachon sozlangan.",
      lines: [
        { prompt: "HQ-R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)#." },
        { prompt: "HQ-R1(config)#", task: "Tunnel0 interfeysini yarating.", accept: ["interface Tunnel0"], explain: "Virtual interfeys yaratildi." },
        { prompt: "HQ-R1(config-if)#", task: "Tunnelga 172.16.0.1/30 manzilini bering.", accept: ["ip address 172.16.0.1 255.255.255.252"], explain: "Tunnel ikki uchi — xuddi /30 kanaldek." },
        { prompt: "HQ-R1(config-if)#", task: "Tunnel manbasi Gi0/1 bo'lsin.", accept: ["tunnel source gigabitEthernet0/1"], explain: "Tashqi paketlar shu interfeys manzilidan (203.0.113.2) chiqadi." },
        { prompt: "HQ-R1(config-if)#", task: "Tunnel manzili filialning 198.51.100.2 manzili bo'lsin.", accept: ["tunnel destination 198.51.100.2"], explain: "Ikkinchi uch ko'rsatildi; filialda xuddi shu sozlama teskari beriladi." },
        { prompt: "HQ-R1(config-if)#", task: "OSPF 1 jarayoniga o'ting.", accept: ["router ospf 1"], explain: "(config-router)#." },
        {
          prompt: "HQ-R1(config-router)#",
          task: "Tunnel tarmog'ini area 0 ga qo'shing.",
          accept: ["network 172.16.0.0 0.0.0.3 area 0"],
          explain: "OSPF qo'shnichiligi tunnel ichida quriladi. Ommaviy 203.0.113.0 tarmog'ini OSPF'ga qo'shmang — aks holda tunnel o'z-o'ziga marshrut izlab, uzilib qoladi.",
        },
        { prompt: "HQ-R1(config-router)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "HQ-R1#." },
        {
          prompt: "HQ-R1#",
          task: "Tunnel interfeysi holatini ko'ring.",
          accept: ["show interfaces Tunnel0"],
          explain: "Tunnel up/up, transport — GRE/IP.",
          output: [
            "Tunnel0 is up, line protocol is up",
            "  Internet address is 172.16.0.1/30",
            "  Tunnel source 203.0.113.2 (GigabitEthernet0/1), destination 198.51.100.2",
            "  Tunnel protocol/transport GRE/IP",
          ],
        },
      ],
    },
    {
      type: "learn",
      title: "Site-to-site IPsec: tarkibiy qismlar",
      body: "Cisco router'da klassik IPsec VPN beshta qismdan yig'iladi. Har biri qarshi tomonda ham mos bo'lishi shart.",
      points: [
        "ISAKMP policy — 1-faza: shifrlash, xesh, autentifikatsiya usuli va Diffie-Hellman guruhi.",
        "Pre-shared key — qarshi tomon bilan umumiy kalit.",
        "Transform set — 2-faza: ma'lumot qanday shifrlanadi.",
        "Crypto ACL — qaysi trafik tunnelga tushadi (ofisdan ofisga). Ikki tomonda ko'zgu bo'lishi kerak.",
        "Crypto map — hammasini birlashtiradi va tashqi interfeysga qo'llanadi.",
      ],
    },
    {
      type: "cli",
      title: "HQ da IPsec VPN",
      scenario: "HQ-R1 (tashqi Gi0/1, 203.0.113.2) va filial (198.51.100.2) o'rtasida IPsec tunnel quring. Shifrlanadigan trafik: HQ 10.10.0.0/16 → filial 10.20.40.0/24.",
      lines: [
        { prompt: "HQ-R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)#." },
        { prompt: "HQ-R1(config)#", task: "10-raqamli ISAKMP siyosatini yarating.", accept: ["crypto isakmp policy 10"], explain: "(config-isakmp)# — 1-faza parametrlari." },
        { prompt: "HQ-R1(config-isakmp)#", task: "Shifrlash: AES 256.", accept: ["encryption aes 256"], explain: "Boshqaruv kanali AES-256 bilan shifrlanadi." },
        { prompt: "HQ-R1(config-isakmp)#", task: "Xesh: SHA-256.", accept: ["hash sha256"], explain: "Yaxlitlik tekshiruvi." },
        { prompt: "HQ-R1(config-isakmp)#", task: "Autentifikatsiya: umumiy kalit.", accept: ["authentication pre-share"], explain: "Tomonlar bir-birini umumiy kalit bilan tanishadi." },
        { prompt: "HQ-R1(config-isakmp)#", task: "Diffie-Hellman guruhi 14.", accept: ["group 14"], explain: "Kalitlar xavfsiz kelishiladi. 1, 2 va 5-guruhlar eskirgan." },
        { prompt: "HQ-R1(config-isakmp)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "(config)#." },
        {
          prompt: "HQ-R1(config)#",
          task: "Filial (198.51.100.2) uchun VpnKalit2026 kalitini bering.",
          accept: ["crypto isakmp key VpnKalit2026 address 198.51.100.2"],
          explain: "Haqiqiy ishda uzun tasodifiy kalit ishlatiladi va parollar omborida saqlanadi.",
        },
        {
          prompt: "HQ-R1(config)#",
          task: "TS nomli transform set: ESP AES-256 va SHA-256 HMAC.",
          accept: ["crypto ipsec transform-set TS esp-aes 256 esp-sha256-hmac"],
          explain: "(cfg-crypto-trans)# — 2-faza: ma'lumot shu algoritmlar bilan himoyalanadi.",
        },
        { prompt: "HQ-R1(cfg-crypto-trans)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "(config)#." },
        {
          prompt: "HQ-R1(config)#",
          task: "110-ACL: 10.10.0.0/16 dan 10.20.40.0/24 ga trafik.",
          accept: ["access-list 110 permit ip 10.10.0.0 0.0.255.255 10.20.40.0 0.0.0.255"],
          explain: "Faqat ofislararo trafik shifrlanadi; internet trafigi tunnelga tushmaydi.",
        },
        {
          prompt: "HQ-R1(config)#",
          task: "VPN nomli crypto map'ning 10-yozuvini yarating (IKE bilan).",
          accept: ["crypto map VPN 10 ipsec-isakmp"],
          explain: "(config-crypto-map)#. IOS ogohlantiradi: peer va ACL berilmaguncha map o'chiq.",
          output: ["% NOTE: This new crypto map will remain disabled until a peer", "        and a valid access list have been configured."],
        },
        { prompt: "HQ-R1(config-crypto-map)#", task: "Qarshi tomon: 198.51.100.2.", accept: ["set peer 198.51.100.2"], explain: "Tunnelning ikkinchi uchi." },
        { prompt: "HQ-R1(config-crypto-map)#", task: "TS transform set'ini ishlating.", accept: ["set transform-set TS"], explain: "2-faza parametrlari bog'landi." },
        { prompt: "HQ-R1(config-crypto-map)#", task: "110-ACL'ni bog'lang.", accept: ["match address 110"], explain: "Qaysi trafik shifrlanishi belgilandi." },
        { prompt: "HQ-R1(config-crypto-map)#", task: "Global rejimga qayting.", accept: ["exit"], explain: "(config)#." },
        { prompt: "HQ-R1(config)#", task: "Tashqi interfeys Gi0/1 ga kiring.", accept: ["interface gigabitEthernet0/1"], explain: "(config-if)#." },
        { prompt: "HQ-R1(config-if)#", task: "VPN crypto map'ini qo'llang.", accept: ["crypto map VPN"], explain: "Endi 110-ACL'ga mos trafik shifrlanib, filialga yuboriladi." },
        { prompt: "HQ-R1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "HQ-R1#. Tunnel trafik paydo bo'lgandagina quriladi — HQ kompyuteridan filialga ping qiling." },
        {
          prompt: "HQ-R1#",
          task: "1-faza holatini ko'ring.",
          accept: ["show crypto isakmp sa"],
          explain: "QM_IDLE va ACTIVE — 1-faza tayyor, tunnel ishlamoqda. Paketlar sonini show crypto ipsec sa ko'rsatadi.",
          output: ["IPv4 Crypto ISAKMP SA", "dst             src             state          conn-id status", "198.51.100.2    203.0.113.2     QM_IDLE           1001 ACTIVE"],
        },
      ],
    },
    {
      type: "learn",
      title: "VPN va NAT: klassik tuzoq",
      body: "Router'da PAT ham bo'lsa, chiquvchi trafik avval NAT'dan o'tadi: manba manzili ommaviyga almashtiriladi va paket endi crypto ACL'ga mos kelmaydi — tunnelga tushmaydi. Yechim: NAT ACL'ida ofislararo trafikni istisno qilish (deny), qolganini tarjima qilish.",
      points: [
        "ip access-list extended NAT — NAT uchun nomli ACL.",
        "deny ip 10.10.0.0 0.0.255.255 10.20.40.0 0.0.0.255 — ofislararo trafik tarjima qilinmaydi va tunnelga tushadi.",
        "permit ip 10.10.0.0 0.0.255.255 any — qolgan (internet) trafik tarjima qilinadi.",
        "ip nat inside source list NAT interface gigabitEthernet0/1 overload — PAT shu ACL bilan ishlaydi.",
      ],
      visual: {
        kind: "flow",
        title: "NAT ofislararo trafikni tarjima qilib yuborsa, u tunnelga tushmaydi",
        nodes: [
          { id: "pc", label: "HQ xodimi", device: "pc", at: [0, 0], sub: "10.10.10.5" },
          { id: "hq", label: "HQ router · PAT", device: "router", at: [1, 0] },
          { id: "net", label: "Internet", device: "cloud", at: [2, 1] },
          { id: "br", label: "Filial", device: "router", at: [3, 0], sub: "10.20.40.0/24" },
        ],
        links: [
          { a: "pc", b: "hq" },
          { a: "hq", b: "net" },
          { a: "net", b: "br" },
          { a: "hq", b: "br", medium: "tunnel", label: "IPsec" },
        ],
        frames: [
          {
            caption: "Muammo: paket avval NAT'dan o'tdi — manba 10.10.10.5 ommaviy manzilga almashdi. Crypto ACL faqat 10.10.x.x → 10.20.40.x ni taniydi, paket tunnelga tushmaydi.",
            packets: [{ path: ["pc", "hq", "net"], label: "src 203.0.113.2", tone: "red", drop: true }],
          },
          {
            caption: "Yechim: NAT ACL'ida ofislararo trafik deny — u tarjima qilinmaydi, crypto ACL'ga mos keladi va tunnelga tushadi.",
            packets: [{ path: ["pc", "hq", "br"], label: "src 10.10.10.5", tone: "green" }],
          },
          {
            caption: "Qolgan internet trafigi esa odatdagidek PAT bilan chiqadi.",
            packets: [{ path: ["pc", "hq", "net"], label: "Internet", tone: "violet" }],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Internet ishlaydi, lekin show crypto isakmp sa bo'sh va ofislararo ping ishlamaydi. Router'da PAT ham sozlangan. Birinchi nimani tekshirasiz?",
      options: [
        "NAT ACL'ida ofislararo trafik istisno qilinganini va ikki tomondagi crypto ACL'lar ko'zgu ekanini",
        "Wi-Fi kanalini",
        "STP root'ni",
        "DHCP pool'ini",
      ],
      answerIndex: 0,
      explanation: "Trafik NAT'da ommaviy manzilga almashsa, crypto ACL'ga mos kelmaydi va tunnel umuman qurilmaydi.",
    },
    {
      type: "learn",
      title: "Amaliy maslahat: MTU",
      body: "Tunnel har paketga qo'shimcha sarlavha qo'shadi (GRE — 24 bayt, IPsec bilan undan ham ko'p). Katta paketlar bo'linib ketmasligi uchun tunnel interfeysida odatda MTU kamaytiriladi.",
      terminal: ["HQ-R1(config-if)# ip mtu 1400", "HQ-R1(config-if)# ip tcp adjust-mss 1360"],
      visual: {
        kind: "encap",
        frames: [
          {
            label: "Oddiy paket · 1500 B",
            caption: "Ethernet'da paket ko'pi bilan 1500 bayt (MTU).",
            blocks: [
              { id: "ip", text: "IP 20", tone: "cyan", size: 1 },
              { id: "tcp", text: "TCP 20", tone: "violet", size: 1 },
              { id: "data", text: "Ma'lumot 1460", tone: "green", size: 5 },
            ],
          },
          {
            label: "GRE ichida · 1524 B",
            caption: "Tunnel yangi IP (20) va GRE (4) sarlavhasini qo'shdi: 1524 bayt — MTU'dan katta, paket bo'linadi yoki tashlanadi.",
            blocks: [
              { id: "outer", text: "Yangi IP 20", tone: "blue", size: 1 },
              { id: "gre", text: "GRE 4", tone: "amber", size: 0.6 },
              { id: "ip", text: "IP 20", tone: "cyan", size: 1 },
              { id: "tcp", text: "TCP 20", tone: "violet", size: 1 },
              { id: "data", text: "Ma'lumot 1460", tone: "red", size: 5 },
            ],
          },
          {
            label: "ip mtu 1400 · adjust-mss 1360",
            caption: "Tunnelda MTU 1400 va MSS 1360 qilinadi: ma'lumot qismi kichrayadi, sarlavhalar bilan birga ham 1500 dan oshmaydi.",
            blocks: [
              { id: "outer", text: "Yangi IP 20", tone: "blue", size: 1 },
              { id: "gre", text: "GRE 4", tone: "amber", size: 0.6 },
              { id: "ip", text: "IP 20", tone: "cyan", size: 1 },
              { id: "tcp", text: "TCP 20", tone: "violet", size: 1 },
              { id: "data2", text: "Ma'lumot 1360", tone: "green", size: 4.5 },
            ],
          },
        ],
      },
    },
    {
      type: "input",
      question: "GRE har paketga 24 bayt qo'shadi. Kanal MTU'si 1500 bo'lsa, tunnel ichidagi IP paket eng ko'pi bilan necha bayt bo'lishi mumkin?",
      answers: ["1476"],
      hint: "1500 − 24.",
      explanation: "1500 − 24 = 1476. Cisco Tunnel interfeysining standart IP MTU'si ham aynan shu.",
      placeholder: "Bayt",
    },
    {
      type: "lab",
      title: "Packet Tracer: ikki ofis tunnel orqali",
      tasks: [
        "HQ-R1 — ISP — BR-R1 zanjirini quring. Har ofis router'ida LAN va default marshrut ISP'ga.",
        "Ikkala router'da Tunnel0 sozlang (manzillar teskari).",
        "OSPF'ni faqat LAN va tunnel tarmoqlari uchun yoqing.",
        "HQ kompyuteridan filial kompyuteriga ping va tracert qiling.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "show ip ospf neighbor", note: "Qo'shni Tunnel0 interfeysi orqali FULL bo'lishi kerak." },
          { command: "show ip route ospf", note: "Filial LAN'i «O ... via 172.16.0.2, Tunnel0» ko'rinishida." },
          { command: "tracert 10.20.40.10", note: "HQ kompyuteridan: yo'lda faqat tunnel uchlari ko'rinadi, ISP router'lari ko'rinmaydi.", ifFails: "Tunnel up/up ekanini va ikki tomonda source/destination teskari ekanini tekshiring." },
        ],
      },
      expected: "Ofislar o'rtasida ping ishlaydi; tracert natijasida provayder router'lari yashiringan.",
    },
    {
      type: "practice",
      title: "Qaror jadvali",
      instructions: [
        "Uch holat uchun eng mos yechimni yozing: 1) 30 ta xodim uydan ishlaydi; 2) 5 ta filial bitta tarmoqdek ishlashi kerak; 3) filialda video qo'ng'iroqlar sifatsiz.",
        "Har javob yoniga sababini bir jumlada yozing.",
      ],
    },
  ],
};
