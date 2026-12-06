import type { Lesson } from "../types";

export const iosCli: Lesson = {
  id: "ios-cli",
  title: "Cisco IOS CLI va qurilmani himoyalash",
  summary: "Router va switch'ni buyruqlar qatori orqali boshqarish: rejimlar, parollar, SSH va konfiguratsiyani saqlash.",
  estimatedMinutes: 60,
  goals: [
    "IOS rejimlari o'rtasida erkin harakatlanasiz",
    "Qurilmaga nom, parol va SSH sozlaysiz",
    "running-config va startup-config farqini bilasiz va konfiguratsiyani saqlaysiz",
  ],
  requires: "Cisco Packet Tracer",
  recap: [
    "Rejimlar: > (User EXEC) → # (Privileged) → (config)# → (config-if)# / (config-line)#.",
    "enable secret xeshlangan holda saqlanadi; Telnet o'rniga SSH ishlating.",
    "Sozlamalar RAM'da (running-config); copy running-config startup-config bilan saqlang.",
  ],
  steps: [
    {
      type: "learn",
      title: "Nega buyruqlar qatori?",
      body: "Haqiqiy router va switch'larda grafik interfeys deyarli yo'q. Ular CLI (buyruqlar qatori) orqali konsol kabeli yoki SSH bilan sozlanadi. Cisco qurilmalarining operatsion tizimi IOS deyiladi; Packet Tracer uni aniq takrorlaydi.",
    },
    {
      type: "learn",
      title: "IOS rejimlari",
      body: "Prompt (qator boshidagi belgi) qaysi rejimda turganingizni ko'rsatadi. Har rejimda faqat o'ziga tegishli buyruqlar ishlaydi.",
      visual: {
        kind: "stack",
        layers: [
          { label: "R1>", note: "User EXEC: faqat cheklangan ko'rish" },
          { label: "R1#", note: "Privileged EXEC: barcha show, saqlash · enable", accent: true },
          { label: "R1(config)#", note: "Global sozlash · configure terminal", accent: true },
          { label: "R1(config-if)#", note: "Bitta interfeysni sozlash · interface ...", accent: true },
          { label: "R1(config-line)#", note: "Konsol yoki VTY liniyasi · line ..." },
        ],
      },
    },
    {
      type: "learn",
      title: "Rejimlar orasida harakat",
      body: "Kirish uchun alohida buyruq, chiqish uchun ikki usul bor.",
      points: [
        "exit — bir pog'ona orqaga qaytadi.",
        "end (yoki Ctrl + Z) — istalgan sozlash rejimidan to'g'ridan-to'g'ri R1# ga qaytadi.",
        "disable — R1# dan R1> ga tushadi.",
      ],
      visual: {
        kind: "timeline",
        stages: [
          { label: "R1>", duration: "User EXEC", tone: "muted", note: "Ulangan zahoti shu yerdasiz: faqat cheklangan ko'rish. Yuqoriga: enable." },
          { label: "R1#", duration: "Privileged EXEC", tone: "cyan", note: "Barcha show buyruqlari, saqlash, qayta yuklash. Sozlashga: configure terminal." },
          { label: "R1(config)#", duration: "Global config", tone: "violet", note: "Butun qurilmaga oid sozlamalar: hostname, marshrutlar. Portga: interface g0/0." },
          { label: "R1(config-if)#", duration: "Interface config", tone: "green", note: "Bitta port: IP manzil, no shutdown. exit — bir pog'ona orqaga, end — to'g'ri R1# ga." },
        ],
      },
    },
    {
      type: "order",
      title: "Rejimlarni tartiblang",
      prompt: "Router'ni yoqqaningizdan keyin interfeysni sozlashgacha bo'lgan rejimlarni tartib bilan bosing.",
      items: ["R1>", "R1#", "R1(config)#", "R1(config-if)#"],
    },
    {
      type: "quiz",
      question: "Prompt «R1(config)#» bo'lsa, siz qaysi rejimdasiz?",
      options: ["User EXEC", "Privileged EXEC", "Global configuration", "Interface configuration"],
      answerIndex: 2,
      explanation: "(config)# — global sozlash rejimi. Bu yerda hostname, marshrutlar, parollar kabi butun qurilmaga tegishli sozlamalar beriladi.",
    },
    {
      type: "learn",
      title: "Tezlik uchun yordamchilar",
      body: "Mutaxassislar buyruqlarni to'liq yozmaydi. IOS uchta yordamchi beradi.",
      points: [
        "? — shu joyda qanday buyruq yoki parametr yozish mumkinligini ko'rsatadi.",
        "Tab — boshlangan so'zni to'liq qilib beradi: conf + Tab → configure.",
        "Qisqartma — so'zning bir xil boshlanishi yetarli: conf t, sh run, int g0/0.",
      ],
      terminal: ["R1# sh ?", "  access-lists  List access lists", "  clock         Display the system clock", "  ..."],
    },
    {
      type: "learn",
      title: "Ikki xil konfiguratsiya",
      body: "Siz yozgan har buyruq darhol ishlaydi, lekin faqat operativ xotirada (RAM) saqlanadi. Qurilma o'chib yonsa, hammasi yo'qoladi — agar saqlamagan bo'lsangiz.",
      points: [
        "running-config — hozir ishlayotgan sozlamalar (RAM).",
        "startup-config — yonganda yuklanadigan sozlamalar (NVRAM).",
        "copy running-config startup-config — joriyini saqlaydi.",
      ],
      visual: {
        kind: "compare",
        columns: [
          { title: "running-config", tone: "amber" },
          { title: "startup-config", tone: "green" },
        ],
        rows: [
          { label: "Qayerda", values: ["RAM (operativ xotira)", "NVRAM (o'chganda ham saqlanadi)"] },
          { label: "Qachon o'zgaradi", values: ["Har buyruqdan keyin darhol", "Faqat copy run start (yoki write) bilan"] },
          { label: "O'chib-yonsa", values: ["Yo'qoladi", "Qurilma aynan shundan yuklanadi"] },
          { label: "Ko'rish", values: ["show running-config", "show startup-config"] },
        ],
      },
    },
    {
      type: "quiz",
      question: "Router qayta yongandan keyin kecha kiritilgan sozlamalar yo'qoldi. Eng ehtimoliy sabab?",
      options: [
        "Konfiguratsiya startup-config'ga saqlanmagan",
        "Kabel uzilgan",
        "Hostname noto'g'ri",
        "IOS eskirgan",
      ],
      answerIndex: 0,
      explanation: "running-config RAM'da turadi. copy running-config startup-config bajarilmasa, qayta yonganda eski startup-config yuklanadi.",
    },
    {
      type: "learn",
      title: "Asosiy himoya",
      body: "Har yangi qurilmada birinchi navbatda shular sozlanadi.",
      points: [
        "hostname — qurilmaga nom (R1, SW1).",
        "enable secret — R1# ga kirish paroli, xeshlangan holda saqlanadi.",
        "line console 0 + password + login — konsol orqali kirishga parol.",
        "service password-encryption — ochiq turgan boshqa parollarni yashiradi.",
      ],
    },
    {
      type: "cli",
      title: "Yangi router'ni himoyalang",
      scenario: "Qutidan chiqqan router. Unga R1 nomini bering, parollarni sozlang va saqlang.",
      lines: [
        { prompt: "Router>", task: "Imtiyozli rejimga o'ting.", accept: ["enable"], explain: "Prompt # ga o'zgardi: endi barcha buyruqlar ochiq." },
        { prompt: "Router#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)# — qurilma bo'yicha sozlamalar rejimi." },
        { prompt: "Router(config)#", task: "Qurilmaga R1 nomini bering.", accept: ["hostname R1"], explain: "Prompt darhol R1 ga o'zgardi." },
        { prompt: "R1(config)#", task: "Imtiyozli rejim uchun xeshlangan parol qo'ying: Cisco123", accept: ["enable secret Cisco123"], explain: "Endi enable buyrug'idan keyin parol so'raladi." },
        { prompt: "R1(config)#", task: "Konsol liniyasini sozlash rejimiga o'ting.", accept: ["line console 0"], explain: "(config-line)# — konsol porti sozlamalari." },
        { prompt: "R1(config-line)#", task: "Konsol uchun parol bering: Konsol123", accept: ["password Konsol123"], explain: "Parol berildi, lekin hali so'ralmaydi." },
        { prompt: "R1(config-line)#", task: "Kirishda parol so'rashni yoqing.", accept: ["login"], explain: "Endi konsolga ulanganda parol so'raladi." },
        { prompt: "R1(config-line)#", task: "Global sozlash rejimiga bir pog'ona qayting.", accept: ["exit"], explain: "(config)# ga qaytdingiz." },
        { prompt: "R1(config)#", task: "Ochiq turgan parollarni shifrlang.", accept: ["service password-encryption"], explain: "running-config'da konsol paroli endi ochiq ko'rinmaydi." },
        { prompt: "R1(config)#", task: "Imtiyozli rejimga to'g'ridan-to'g'ri qayting.", accept: ["end"], explain: "R1# — sozlash tugadi." },
        {
          prompt: "R1#",
          task: "Joriy konfiguratsiyani startup-config'ga saqlang.",
          accept: ["copy running-config startup-config", "write memory"],
          explain: "Sozlamalar NVRAM'ga yozildi: endi qayta yonganda ham saqlanadi.",
          output: ["Destination filename [startup-config]?", "Building configuration...", "[OK]"],
        },
      ],
    },
    {
      type: "quiz",
      question: "enable password va enable secret ikkalasi berilgan. Qaysi biri ishlaydi va nega?",
      options: [
        "enable password, chunki u birinchi",
        "enable secret, chunki u ustun va xeshlangan",
        "Ikkalasi ham navbat bilan",
        "Hech biri, xato yuz beradi",
      ],
      answerIndex: 1,
      explanation: "Ikkalasi bo'lsa, IOS enable secret'ni ishlatadi. U kuchli xesh bilan saqlanadi, shuning uchun faqat shu ishlatiladi.",
    },
    {
      type: "learn",
      title: "SSH: masofadan xavfsiz kirish",
      body: "Telnet parolni ochiq matnda yuboradi, SSH esa shifrlaydi. SSH uchun RSA kalit kerak, kalit esa hostname va domen nomi bo'yicha yaratiladi. Shuning uchun tartib muhim.",
      points: ["1. hostname va ip domain-name", "2. crypto key generate rsa (kamida 1024 bit tavsiya)", "3. Lokal foydalanuvchi va VTY liniyalarida faqat SSH"],
      visual: {
        kind: "flow",
        title: "Telnet parolni ochiq yuboradi, SSH esa shifrlaydi",
        nodes: [
          { id: "admin", label: "Administrator", device: "laptop", at: [0, 0] },
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "r1", label: "R1", device: "router", at: [2, 0] },
          { id: "spy", label: "Tinglovchi", device: "attacker", at: [1, 1] },
        ],
        links: [
          { a: "admin", b: "sw" },
          { a: "sw", b: "r1" },
          { a: "sw", b: "spy" },
        ],
        frames: [
          {
            caption: "Telnet: login va parol ochiq matnda ketadi. Tarmoqni tinglayotgan har kim uni bemalol o'qiydi.",
            packets: [
              { path: ["admin", "sw", "r1"], label: "parol: Cisco123", tone: "amber" },
              { path: ["admin", "sw", "spy"], label: "Cisco123", tone: "red" },
            ],
          },
          {
            caption: "SSH: hamma narsa shifrlangan. Tinglovchi ma'nosiz baytlarni ko'radi — parol ham, buyruqlar ham sir qoladi.",
            packets: [
              { path: ["admin", "sw", "r1"], label: "x8#Kq2…", tone: "green" },
              { path: ["admin", "sw", "spy"], label: "x8#Kq2…", tone: "muted" },
            ],
          },
        ],
      },
    },
    {
      type: "cli",
      title: "SSH'ni yoqing",
      scenario: "R1 ga masofadan faqat SSH orqali, admin foydalanuvchisi bilan kirish mumkin bo'lsin.",
      lines: [
        { prompt: "R1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "(config)# rejimi." },
        { prompt: "R1(config)#", task: "Domen nomini lab.local qilib bering.", accept: ["ip domain-name lab.local"], explain: "RSA kalit nomi R1.lab.local bo'ladi." },
        {
          prompt: "R1(config)#",
          task: "RSA kalitlarini yarating.",
          accept: ["crypto key generate rsa", "crypto key generate rsa general-keys modulus 2048", "crypto key generate rsa modulus 2048"],
          explain: "Packet Tracer bit sonini so'raydi: 2048 kiriting. Kalit tayyor bo'lgach SSH avtomatik yoqiladi.",
          output: ["How many bits in the modulus [512]: 2048", "% Generating 2048 bit RSA keys, keys will be non-exportable...[OK]"],
        },
        { prompt: "R1(config)#", task: "Faqat SSH 2-versiyasini ishlating.", accept: ["ip ssh version 2"], explain: "Eski va zaifroq SSH 1 o'chirildi." },
        { prompt: "R1(config)#", task: "admin foydalanuvchisini Admin123 paroli bilan yarating.", accept: ["username admin secret Admin123"], explain: "Lokal foydalanuvchi yaratildi; paroli xeshlangan." },
        { prompt: "R1(config)#", task: "0 dan 4 gacha VTY (masofaviy) liniyalarini sozlashga o'ting.", accept: ["line vty 0 4"], explain: "Bir vaqtda 5 ta masofaviy seans uchun sozlama." },
        { prompt: "R1(config-line)#", task: "Liniyalarda faqat SSH'ga ruxsat bering.", accept: ["transport input ssh"], explain: "Telnet endi rad etiladi." },
        { prompt: "R1(config-line)#", task: "Lokal foydalanuvchilar bazasi bilan kirishni yoqing.", accept: ["login local"], explain: "Kirishda foydalanuvchi nomi va parol so'raladi." },
        { prompt: "R1(config-line)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "Sozlash tugadi. Saqlashni unutmang!" },
      ],
    },
    {
      type: "learn",
      title: "Ish joyidagi foydali sozlamalar",
      body: "Har kuni ishlatiladigan bir nechta qo'shimcha buyruq.",
      points: [
        "do show ip interface brief — sozlash rejimidan chiqmasdan show buyrug'ini bajarish.",
        "exec-timeout 5 0 — line rejimida: 5 daqiqa faoliyatsizlikdan keyin seans yopiladi.",
        "login block-for 120 attempts 3 within 60 — 60 soniyada 3 marta xato kirishdan keyin 120 soniya bloklash.",
        "banner motd #Faqat ruxsat etilgan foydalanuvchilar uchun# — kirishda ogohlantirish.",
        "show version — IOS versiyasi, ish vaqti (uptime), xotira va config-register.",
      ],
    },
    {
      type: "learn",
      title: "Yuklanish va parolni tiklash",
      body: "Router yonganda ROM'dagi dastur IOS'ni flash'dan yuklaydi, so'ng NVRAM'dagi startup-config'ni o'qiydi. Qaysi yo'l bilan yuklanishni config-register qiymati belgilaydi.",
      points: [
        "0x2102 — oddiy yuklanish: startup-config o'qiladi.",
        "0x2142 — startup-config e'tiborsiz qoldiriladi. Parol unutilganda ROMMON'da (yoqilganda Break) confreg 0x2142 berib, parolsiz kiriladi, so'ng konfiguratsiya tiklanib, parol almashtiriladi va qiymat 0x2102 ga qaytariladi.",
        "Shuning uchun konsol portiga jismoniy kirish = to'liq nazorat: qurilmalar qulflangan shkafda turishi kerak.",
      ],
      visual: {
        kind: "timeline",
        stages: [
          { label: "POST", duration: "ROM", tone: "muted", note: "Qurilma o'z apparatini tekshiradi: xotira, portlar, ventilyator." },
          { label: "Bootstrap", duration: "ROM", tone: "violet", note: "ROM'dagi kichik dastur config-register qiymatini o'qiydi va IOS'ni qayerdan yuklashni hal qiladi." },
          { label: "IOS yuklanadi", duration: "flash", tone: "cyan", note: "Operatsion tizim flash xotiradan RAM'ga ko'chiriladi." },
          { label: "startup-config", duration: "NVRAM", tone: "green", note: "0x2102 — sozlamalar NVRAM'dan o'qiladi. 0x2142 — o'tkazib yuboriladi: parolni tiklash yo'li shu." },
        ],
      },
    },
    {
      type: "quiz",
      question: "Router'ning enable paroli unutilgan. Parolni tiklash jarayonida qaysi config-register qiymati vaqtincha qo'yiladi?",
      options: ["0x2102", "0x2142", "0x0102", "0xFFFF"],
      answerIndex: 1,
      explanation: "0x2142 startup-config'ni o'tkazib yuboradi. Ish tugagach qiymat 0x2102 ga qaytariladi, aks holda keyingi yuklanishda ham konfiguratsiya o'qilmaydi.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: konfiguratsiyani ko'rish",
      prompt: "Joriy konfiguratsiyani ko'rsatadigan buyruqni yozing (to'liq yoki qisqa shaklda).",
      options: [
        { command: "show running-config", os: "To'liq" },
        { command: "sh run", os: "Qisqa" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "Packet Tracer: router'ni noldan himoyalang",
      tasks: [
        "1 ta 2911 router va 1 ta PC qo'ying. PC'ni router konsoliga Console kabeli bilan ulang.",
        "PC → Desktop → Terminal orqali router CLI'ga kiring.",
        "Yuqoridagi ikki terminal mashqidagi buyruqlarni haqiqiy router'da takrorlang.",
        "Saqlang, so'ng reload qilib, sozlamalar saqlanganini tekshiring.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "show running-config", note: "Barcha sozlamalar ro'yxatda borligini tekshiring; parollar shifrlangan ko'rinishi kerak." },
          { command: "copy running-config startup-config", note: "Joriy sozlamalarni NVRAM'ga saqlaydi." },
          { command: "reload", note: "Qurilmani qayta yuklaydi. Yonganidan keyin R1 nomi va parollar saqlanib qolgan bo'lishi kerak." },
        ],
      },
      expected: "Qayta yonganidan keyin prompt R1> bo'ladi, konsol va enable parollari so'raladi.",
    },
    {
      type: "practice",
      title: "Rejimlar xaritasi",
      instructions: [
        "Qog'ozga 5 ta rejimni (>, #, (config)#, (config-if)#, (config-line)#) yodingizdan yozing.",
        "Har ikkisi orasiga o'tish buyrug'ini yozing: enable, configure terminal, interface, line, exit, end.",
        "Xatosiz chizguningizcha takrorlang.",
      ],
      seconds: 90,
    },
  ],
};
