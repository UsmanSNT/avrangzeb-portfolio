import type { Lesson } from "../types";

export const firewallBasics: Lesson = {
  id: "firewall-basics",
  title: "Firewall va serverni himoyalash",
  summary: "Stateful filtrlash, zonalar va DMZ, NGFW imkoniyatlari; Linux serverni ufw va SSH sozlamalari bilan himoyalash, natijani nmap bilan tekshirish.",
  estimatedMinutes: 65,
  goals: [
    "ACL va stateful firewall farqini tushuntirasiz",
    "Zonalar va DMZ bilan xavfsiz arxitekturani chizasiz",
    "Linux serverni «hammasi yopiq, keraklisi ochiq» tamoyili bilan himoyalaysiz",
  ],
  requires: "Linux (VirtualBox yoki WSL); 2-bosqich ACL darsi",
  recap: [
    "ACL har paketni alohida ko'radi; stateful firewall ulanish holatini eslab, javobni avtomatik o'tkazadi.",
    "Zonalar: inside (ishonchli), DMZ (ommaviy serverlar), outside (internet). Standart siyosat — deny.",
    "Server: ufw default deny incoming, faqat kerakli portlar; SSH — kalit bilan, parol va root kirish o'chiq.",
  ],
  steps: [
    {
      type: "learn",
      title: "ACL yetarli emasmi?",
      body: "2-bosqichdagi ACL har paketni alohida tekshiradi: u paket qaysi ulanishning javobi ekanini bilmaydi. Shuning uchun internetdan javoblar kirishi uchun ACL'da keng ochiq qoidalar yozishga to'g'ri keladi. Stateful firewall esa har ulanishni holatlar jadvaliga yozadi: ichkaridan boshlangan ulanishning javobi avtomatik o'tadi, tashqaridan boshlangan begona ulanish esa to'siladi.",
      visual: {
        kind: "compare",
        columns: [
          { title: "ACL (stateless)", tone: "amber" },
          { title: "Stateful firewall", tone: "green" },
        ],
        rows: [
          { label: "Har paketga", values: ["Alohida qaraydi, oldingisini eslamaydi", "Qaysi ulanishga tegishli ekanini biladi"] },
          { label: "Javob trafigi", values: ["Uni o'tkazish uchun keng qoida kerak", "Jadvalda bor bo'lsa — avtomatik o'tadi"] },
          { label: "Tashqaridan begona ulanish", values: ["Qoida keng bo'lsa, o'tib ketishi mumkin", "Jadvalda yo'q — to'siladi"] },
        ],
      },
    },
    {
      type: "learn",
      title: "Holatlar jadvali",
      body: "Firewall chiquvchi ulanishni eslab qoladi va faqat unga mos javobni ichkariga o'tkazadi.",
      visual: {
        kind: "flow",
        title: "Stateful firewall ichkaridan boshlangan ulanishni eslab qoladi",
        nodes: [
          { id: "pc", label: "PC (inside)", device: "pc", at: [0, 0], sub: "10.10.10.20" },
          { id: "fw", label: "Firewall", device: "firewall", at: [1, 0] },
          { id: "web", label: "Sayt", device: "server", at: [2, 0], sub: "93.184.216.34" },
          { id: "evil", label: "Begona", device: "attacker", at: [2, 1] },
        ],
        links: [
          { a: "pc", b: "fw" },
          { a: "fw", b: "web" },
          { a: "fw", b: "evil" },
        ],
        zones: [
          { label: "Inside", tone: "green", from: [0, 0], to: [0, 0] },
          { label: "Outside", tone: "violet", from: [2, 0], to: [2, 1] },
        ],
        frames: [
          {
            caption: "PC saytga ulanmoqda. Firewall siyosatga ko'ra ruxsat beradi va ulanishni holatlar jadvaliga yozadi.",
            packets: [{ path: ["pc", "fw", "web"], label: "SYN → 443" }],
            table: { title: "Holatlar jadvali", rows: ["10.10.10.20:51000 → 93.184.216.34:443  TCP"] },
          },
          {
            caption: "Sayt javob qaytardi. Firewall jadvalga qaraydi: bu mavjud ulanishning javobi — o'tkazadi.",
            packets: [{ path: ["web", "fw", "pc"], label: "SYN/ACK", tone: "green" }],
            table: { title: "Holatlar jadvali", rows: ["10.10.10.20:51000 → 93.184.216.34:443  TCP  ESTABLISHED"] },
          },
          {
            caption: "Tashqaridan kimdir o'zi ulanmoqchi bo'ldi. Jadvalda bunday ulanish yo'q — paket to'siladi.",
            packets: [{ path: ["evil", "fw"], label: "SYN → 10.10.10.20", tone: "red", drop: true }],
            table: { title: "Holatlar jadvali", rows: ["10.10.10.20:51000 → 93.184.216.34:443  TCP  ESTABLISHED"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Tashqaridan hech qanday ichki so'rovga mos kelmaydigan TCP SYN/ACK paketi keldi. Stateful firewall nima qiladi?",
      options: ["O'tkazadi — bu javob paketi", "Tashlaydi — holatlar jadvalida bunday ulanish yo'q", "Ichkaridagi barcha kompyuterlarga yuboradi", "Router'ga qaytaradi"],
      answerIndex: 1,
      explanation: "Stateful firewall faqat jadvaldagi ulanishlarning javoblarini o'tkazadi. Begona «javob» — skanerlash yoki hujum belgisi.",
    },
    {
      type: "learn",
      title: "Zonalar va DMZ",
      body: "Firewall interfeyslari zonalarga bo'linadi: ichki tarmoq (inside), internet (outside) va ommaviy serverlar uchun alohida zona — DMZ. Trafik zonadan zonaga faqat siyosat bo'yicha o'tadi.",
      visual: {
        kind: "flow",
        title: "Inside, DMZ va outside zonalari orasidagi siyosat",
        nodes: [
          { id: "pc", label: "Xodim", device: "pc", at: [0, 0] },
          { id: "fw", label: "Firewall", device: "firewall", at: [1, 0] },
          { id: "net", label: "Internet", device: "cloud", at: [2, 0] },
          { id: "web", label: "Veb-server", device: "server", at: [1, 1] },
        ],
        links: [
          { a: "pc", b: "fw" },
          { a: "fw", b: "net" },
          { a: "fw", b: "web" },
        ],
        zones: [
          { label: "Inside", tone: "green", from: [0, 0], to: [0, 0] },
          { label: "Outside", tone: "violet", from: [2, 0], to: [2, 0] },
          { label: "DMZ", tone: "amber", from: [1, 1], to: [1, 1] },
        ],
        frames: [
          {
            caption: "Inside → outside: ruxsat. Xodimlar internetdan foydalanadi.",
            packets: [{ path: ["pc", "fw", "net"], label: "Internet", tone: "green" }],
          },
          {
            caption: "Outside → DMZ: faqat ommaviy xizmat, masalan 443. Mijozlar saytni ochadi.",
            packets: [{ path: ["net", "fw", "web"], label: "→ :443", tone: "green" }],
          },
          {
            caption: "Outside → inside: hech qachon to'g'ridan-to'g'ri.",
            packets: [{ path: ["net", "fw"], label: "→ inside", tone: "red", drop: true }],
          },
          {
            caption: "DMZ → inside: faqat minimal kerakli port. Veb-server buzilsa ham, hujumchi u orqali ichkariga o'tolmaydi.",
            packets: [{ path: ["web", "fw"], label: "SSH → inside", tone: "red", drop: true }],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Zonalar orasidagi siyosat",
      body: "Har yo'nalish uchun alohida qaror qabul qilinadi.",
      points: [
        "Inside → outside: ruxsat (kerakli portlar bilan cheklash mumkin).",
        "Outside → DMZ: faqat ommaviy xizmatlar, masalan 443.",
        "Outside → inside: hech qachon to'g'ridan-to'g'ri.",
        "DMZ → inside: minimal (masalan, faqat ma'lumotlar bazasi porti) — DMZ server buzilsa ham, hujumchi ichkariga o'tolmasligi uchun.",
      ],
    },
    {
      type: "quiz",
      question: "Kompaniya veb-serveri internetdan ochilishi kerak. Uni qayerga joylashtirasiz?",
      options: [
        "Xodimlar bilan bitta VLAN'ga (inside)",
        "DMZ'ga: tashqaridan faqat 443 ochiladi, DMZ'dan ichkariga yo'l deyarli yopiq",
        "Firewall'dan tashqariga, himoyasiz",
        "Mehmonlar Wi-Fi tarmog'iga",
      ],
      answerIndex: 1,
      explanation: "Ommaviy server eng ko'p hujumga uchraydi. DMZ uni ichki tarmoqdan ajratadi: server buzilsa ham, xodimlar kompyuterlari himoyalangan qoladi.",
    },
    {
      type: "learn",
      title: "NGFW: zamonaviy firewall",
      body: "Ish joyida asosan yangi avlod firewall'lari (NGFW) uchraydi. Ular portlardan tashqari ilova va foydalanuvchini ham ko'radi.",
      points: [
        "Ilovani taniydi: «443-port» emas, «Zoom» yoki «YouTube» darajasida siyosat.",
        "Foydalanuvchi bo'yicha qoidalar (Active Directory bilan).",
        "IPS — ma'lum hujum imzolarini to'sadi; URL filtrlash va TLS inspeksiya.",
        "Uchraydigan nomlar: Palo Alto, Fortinet FortiGate, Cisco Secure Firewall, Check Point; ochiq manbali — pfSense, OPNsense.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "Klassik firewall", tone: "muted" },
          { title: "NGFW", tone: "green" },
        ],
        rows: [
          { label: "Nimaga qaraydi", values: ["IP manzil va port", "Ilova, foydalanuvchi, mazmun"] },
          { label: "Qoida misoli", values: ["10.10.10.0/24 → any : 443 ruxsat", "Buxgalteriya guruhi → Zoom ruxsat, YouTube yo'q"] },
          { label: "Hujumlar", values: ["Faqat portni yopish", "IPS imzolari, URL filtr, TLS inspeksiya"] },
        ],
      },
    },
    {
      type: "learn",
      title: "Qoida yozish tamoyillari",
      body: "Firewall faqat qoidalari qanchalik yaxshi bo'lsa, shunchalik foydali.",
      points: [
        "Standart siyosat — deny; faqat kerakli trafik ochiladi (least privilege).",
        "Qoidalar yuqoridan pastga tekshiriladi — aniq qoidalar keng qoidalardan oldin.",
        "«any → any» qoidalardan qoching; har qoidaga izoh, egasi va sana yoziladi.",
        "Muntazam audit: hech qachon ishlamagan qoidalar (hit count = 0) o'chiriladi.",
      ],
    },
    {
      type: "quiz",
      question: "Dasturchi «muammo bo'lmasligi uchun serverda barcha portlarni oching» deb so'radi. To'g'ri javob?",
      options: [
        "Hammasini ochaman",
        "Qaysi ilova, qaysi port va qaysi manbadan kerakligini aniqlab, faqat shuni ochaman",
        "Firewall'ni o'chiraman",
        "Sababini aytmasdan rad etaman",
      ],
      answerIndex: 1,
      explanation: "Har ochilgan port — hujum yuzasi. So'rov aniqlashtiriladi, minimal qoida yoziladi va hujjatlanadi.",
    },
    {
      type: "learn",
      title: "Linux serverda: ufw",
      body: "Ubuntu'da ufw — nftables/iptables ustidagi sodda vosita. Tamoyil o'sha: avval hammasini yopish, so'ng keraklisini ochish.",
      points: [
        "sudo ufw default deny incoming va sudo ufw default allow outgoing — standart siyosat.",
        "sudo ufw allow 22/tcp — SSH. Buni ufw'ni yoqishdan OLDIN qiling, aks holda masofadagi serverdan o'zingizni uzib qo'yasiz.",
        "sudo ufw allow from 10.0.0.0/24 to any port 5432 proto tcp — faqat bitta tarmoqdan ruxsat.",
        "sudo ufw status numbered va sudo ufw delete 3 — qoidalarni ko'rish va o'chirish.",
      ],
    },
    {
      type: "cli",
      title: "web01 serverini himoyalang",
      shell: "linux",
      scenario: "Yangi web01 serveri internetga qaragan. Unda faqat SSH (22) va HTTPS (443) ochiq bo'lishi kerak. Siz unga SSH orqali ulangansiz.",
      lines: [
        {
          prompt: "admin@web01:~$ ",
          task: "Tinglayotgan portlarni dastur nomi bilan ko'ring.",
          accept: ["sudo ss -tulpn", "ss -tulpn"],
          explain: "MySQL (3306) va SNMP (161) barcha manzillarda ochiq — ular internetdan ko'rinmasligi kerak.",
          output: [
            "tcp  LISTEN  0.0.0.0:22    users:((\"sshd\",pid=812))",
            "tcp  LISTEN  0.0.0.0:443   users:((\"nginx\",pid=1033))",
            "tcp  LISTEN  0.0.0.0:3306  users:((\"mysqld\",pid=990))",
            "udp  UNCONN  0.0.0.0:161   users:((\"snmpd\",pid=701))",
          ],
        },
        {
          prompt: "admin@web01:~$ ",
          task: "Kiruvchi trafik uchun standart siyosatni deny qiling.",
          accept: ["sudo ufw default deny incoming"],
          explain: "Siyosat o'rnatildi, lekin ufw hali yoqilmagan — seansingiz xavfsiz.",
          output: ["Default incoming policy changed to 'deny'", "(be sure to update your rules accordingly)"],
        },
        {
          prompt: "admin@web01:~$ ",
          task: "Chiquvchi trafikka standart ruxsat bering.",
          accept: ["sudo ufw default allow outgoing"],
          explain: "Server yangilanishlarni yuklay oladi.",
          output: ["Default outgoing policy changed to 'allow'"],
        },
        {
          prompt: "admin@web01:~$ ",
          task: "SSH'ga (22/tcp) ruxsat bering.",
          accept: ["sudo ufw allow 22/tcp", "sudo ufw allow ssh"],
          explain: "SSH birinchi ochiladi — aks holda ufw yoqilganda seansingiz uziladi.",
          output: ["Rules updated", "Rules updated (v6)"],
        },
        {
          prompt: "admin@web01:~$ ",
          task: "HTTPS'ga (443/tcp) ruxsat bering.",
          accept: ["sudo ufw allow 443/tcp", "sudo ufw allow https"],
          explain: "Veb-sayt uchun.",
          output: ["Rules updated", "Rules updated (v6)"],
        },
        {
          prompt: "admin@web01:~$ ",
          task: "Firewall'ni yoqing.",
          accept: ["sudo ufw enable"],
          explain: "Firewall yoqildi va qayta yuklanishdan keyin ham ishlaydi.",
          output: ["Command may disrupt existing ssh connections. Proceed with operation (y|n)? y", "Firewall is active and enabled on system startup"],
        },
        {
          prompt: "admin@web01:~$ ",
          task: "Natijani batafsil ko'ring.",
          accept: ["sudo ufw status verbose"],
          explain: "Faqat 22 va 443 ochiq. Ikkinchi himoya qatlami sifatida MySQL va SNMP'ni faqat 127.0.0.1 da tinglaydigan qilish ham kerak.",
          output: [
            "Status: active",
            "Default: deny (incoming), allow (outgoing), disabled (routed)",
            "To                         Action      From",
            "22/tcp                     ALLOW IN    Anywhere",
            "443/tcp                    ALLOW IN    Anywhere",
          ],
        },
      ],
    },
    {
      type: "learn",
      title: "SSH'ni kuchaytirish",
      body: "Internetga ochiq SSH porti har kuni minglab parol taxminlariga duch keladi. Himoya qadamlari:",
      points: [
        "Parol o'rniga kalit: ssh-keygen -t ed25519, so'ng ssh-copy-id admin@server.",
        "/etc/ssh/sshd_config faylida: PasswordAuthentication no va PermitRootLogin no.",
        "O'zgarishdan keyin sudo systemctl restart ssh — lekin joriy seansni yopmasdan, yangi oynada kirishni sinab ko'ring.",
        "fail2ban — ko'p marta xato kirgan manzillarni vaqtincha bloklaydi.",
      ],
      visual: {
        kind: "flow",
        title: "fail2ban parol taxmin qiluvchini bloklaydi, kalitli administrator esa kiradi",
        nodes: [
          { id: "bot", label: "Bot", device: "attacker", at: [0, 0] },
          { id: "srv", label: "Server · sshd", device: "server", at: [1, 0.5] },
          { id: "admin", label: "Administrator", device: "laptop", at: [0, 1] },
        ],
        links: [
          { a: "bot", b: "srv" },
          { a: "admin", b: "srv" },
        ],
        frames: [
          {
            caption: "Internetdagi bot parollarni birin-ketin taxmin qilyapti.",
            packets: [
              { path: ["bot", "srv"], label: "root / 123456", tone: "red", drop: true },
              { path: ["bot", "srv"], label: "admin / qwerty", tone: "red", drop: true, then: true },
            ],
            table: { title: "auth.log", rows: ["Failed password for root", "Failed password for admin"] },
          },
          {
            caption: "PasswordAuthentication no: parol bilan kirish umuman o'chirilgan. fail2ban esa bot manzilini vaqtincha bloklaydi.",
            blocked: [["bot", "srv"]],
            table: { title: "auth.log", rows: ["Failed password for root", "Failed password for admin", "fail2ban: Ban 45.155.x.x"] },
          },
          {
            caption: "Administrator ed25519 kaliti bilan kiradi — parol tarmoqda umuman yurmaydi.",
            blocked: [["bot", "srv"]],
            packets: [{ path: ["admin", "srv"], label: "SSH kalit", tone: "green" }],
            table: { title: "auth.log", rows: ["Failed password for root", "Failed password for admin", "fail2ban: Ban 45.155.x.x", "Accepted publickey for admin"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "sshd_config'da PasswordAuthentication no qilindi, lekin kalit hali serverga ko'chirilmagan. Seansni yopsangiz nima bo'ladi?",
      options: [
        "Hech narsa — parol bilan kiraman",
        "Serverga qayta kira olmaysiz: konsol yoki provayder paneli orqali kirishga to'g'ri keladi",
        "Server o'chadi",
        "SSH porti o'zgaradi",
      ],
      answerIndex: 1,
      explanation: "Shuning uchun tartib muhim: avval kalitni ko'chirish, yangi oynada kalit bilan kirishni sinash, keyingina parolni o'chirish.",
    },
    {
      type: "order",
      title: "Xavfsiz SSH sozlash tartibi",
      prompt: "Qadamlarni to'g'ri tartibda bosing.",
      items: [
        "Lokal kompyuterda kalit yaratish (ssh-keygen)",
        "Kalitni serverga ko'chirish (ssh-copy-id)",
        "Yangi oynada kalit bilan kirishni sinash",
        "sshd_config'da parol va root kirishni o'chirish",
        "SSH xizmatini qayta ishga tushirish",
        "Yana bir yangi oynada kirishni tekshirish",
      ],
    },
    {
      type: "learn",
      title: "Tekshirish: nmap",
      body: "Qoidalar yozilgach, ularni tashqaridan tekshirish kerak: «menimcha yopiq» emas, «tekshirdim — yopiq». nmap — portlarni skanerlash vositasi. Uni FAQAT o'zingizga tegishli yoki yozma ruxsat berilgan tizimlarda ishlating: begona tizimni skanerlash qonunbuzarlik hisoblanishi mumkin.",
      terminal: ["$ nmap -Pn 203.0.113.10", "Not shown: 998 filtered tcp ports", "PORT    STATE SERVICE", "22/tcp  open  ssh", "443/tcp open  https"],
      points: [
        "open — xizmat javob berdi.",
        "closed — paket yetib bordi, lekin portda xizmat yo'q (RST qaytdi).",
        "filtered — javob yo'q: paketni firewall tashlamoqda.",
      ],
      visual: {
        kind: "flow",
        title: "nmap natijalari: open, closed va filtered",
        nodes: [
          { id: "scan", label: "Sizning noutbuk", device: "laptop", at: [0, 0] },
          { id: "fw", label: "Firewall", device: "firewall", at: [1, 0] },
          { id: "srv", label: "Server", device: "server", at: [2, 0] },
        ],
        links: [
          { a: "scan", b: "fw" },
          { a: "fw", b: "srv" },
        ],
        frames: [
          {
            caption: "22-port: server SYN/ACK bilan javob berdi — open: xizmat ishlayapti.",
            packets: [
              { path: ["scan", "fw", "srv"], label: "SYN :22" },
              { path: ["srv", "fw", "scan"], label: "SYN/ACK", tone: "green", then: true },
            ],
            table: { title: "nmap", rows: ["22/tcp    open"] },
          },
          {
            caption: "23-port: paket serverga yetdi, lekin xizmat yo'q — RST qaytdi: closed.",
            packets: [
              { path: ["scan", "fw", "srv"], label: "SYN :23" },
              { path: ["srv", "fw", "scan"], label: "RST", tone: "amber", then: true },
            ],
            table: { title: "nmap", rows: ["22/tcp    open", "23/tcp    closed"] },
          },
          {
            caption: "3389-port: firewall paketni jim tashladi, javob yo'q — filtered. Qoidalaringiz ishlayapti.",
            packets: [{ path: ["scan", "fw"], label: "SYN :3389", tone: "red", drop: true }],
            table: { title: "nmap", rows: ["22/tcp    open", "23/tcp    closed", "3389/tcp  filtered"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "nmap natijasida 3306/tcp «filtered» deb ko'rsatildi. Bu nima degani?",
      options: ["Port ochiq va MySQL ishlayapti", "Javob kelmadi — paketni firewall tashlamoqda", "Port yopiq, server RST yubordi", "Skanerlash xato ishladi"],
      answerIndex: 1,
      explanation: "filtered — skaner hech qanday javob olmadi. Bizning holatda bu to'g'ri natija: ufw 3306 ga kelgan paketlarni tashlamoqda.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: ufw qoidalari",
      prompt: "ufw qoidalarini raqamlari bilan ko'rsatadigan buyruqni yozing.",
      options: [{ command: "sudo ufw status numbered", os: "Linux" }],
      reps: 3,
    },
    {
      type: "lab",
      title: "O'z serveringizni himoyalang",
      tasks: [
        "Ubuntu VM'da nginx o'rnating.",
        "ufw'ni darsdagi tartibda yoqing: avval 22, keyin 80, so'ng enable.",
        "Asosiy kompyuteringizdan nmap bilan VM'ni skanerlang.",
        "SSH kalit bilan kirishni sozlab, parol bilan kirishni o'chiring va yangi oynada tekshiring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "sudo apt install nginx", note: "VM'da: veb-server o'rnatiladi." },
          { command: "sudo ufw allow 22/tcp", note: "VM'da: avval SSH." },
          { command: "sudo ufw allow 80/tcp", note: "VM'da: veb-sayt." },
          { command: "sudo ufw enable", note: "VM'da: firewall yoqiladi." },
          { command: "nmap -Pn <VM manzili>", note: "Asosiy kompyuterda: faqat 22 va 80 open bo'lishi kerak.", ifFails: "Boshqa portlar ham open bo'lsa, sudo ufw status verbose bilan qoidalarni tekshiring." },
          { command: "ssh-keygen -t ed25519", note: "Asosiy kompyuterda: kalit juftligi yaratiladi." },
          { command: "ssh-copy-id admin@<VM manzili>", note: "Ochiq kalit VM'ga ko'chiriladi." },
        ],
      },
      expected: "nmap faqat 22 va 80 ni open ko'rsatadi; SSH kalit bilan ishlaydi, parol bilan kirish rad etiladi.",
    },
    {
      type: "practice",
      title: "Firewall siyosati jadvali",
      instructions: [
        "Korxona loyihangiz uchun zonalar orasidagi siyosat jadvalini tuzing: manba zona, manzil zona, xizmat/port, harakat, izoh.",
        "Kamida 8 ta qoida; oxirgisi — deny any any (log bilan).",
        "Har qoida uchun «nega kerak?» savoliga bir jumlada javob yozing.",
      ],
    },
  ],
};
