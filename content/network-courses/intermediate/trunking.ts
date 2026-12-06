import type { Lesson } from "../types";

export const trunking: Lesson = {
  id: "trunking",
  title: "Trunk va 802.1Q",
  summary: "Bir nechta VLAN'ni bitta kabel orqali switch'lar orasida tashish. Native VLAN va xavfsizlik.",
  estimatedMinutes: 50,
  goals: [
    "Trunk nima uchun kerakligini va 802.1Q tegi qanday ishlashini tushuntirasiz",
    "Trunk port, native VLAN va ruxsat etilgan VLAN'larni sozlaysiz",
    "show interfaces trunk natijasini o'qiysiz",
  ],
  requires: "Cisco Packet Tracer; 2-darsdagi VLAN laboratoriyasi",
  recap: [
    "Trunk bir kabelda ko'p VLAN tashiydi; har kadrga 802.1Q tegi (VLAN ID) qo'shiladi.",
    "Native VLAN kadrlari tegsiz o'tadi; ikki tomonda bir xil bo'lishi shart.",
    "Xavfsizlik: rejimni qo'lda belgilang, native VLAN'ni ishlatilmaydigan VLAN'ga o'zgartiring.",
  ],
  steps: [
    {
      type: "learn",
      title: "Muammo: ikki switch, ko'p VLAN",
      body: "Savdo bo'limi ikki qavatda joylashgan: VLAN 10 ham SW1 da, ham SW2 da bor. Har VLAN uchun switch'lar orasiga alohida kabel tortish — isrof. Trunk bitta kabel orqali barcha VLAN'larni tashiydi.",
      visual: {
        kind: "flow",
        title: "Ikki qavat, ikki VLAN, switch'lar orasida bitta trunk kabel",
        nodes: [
          { id: "sw1", label: "SW1 · 1-qavat", device: "switch", at: [0.5, 0] },
          { id: "sw2", label: "SW2 · 2-qavat", device: "switch", at: [2.5, 0] },
          { id: "a1", label: "Savdo", device: "pc", at: [0, 1], sub: "VLAN 10" },
          { id: "b1", label: "Kadrlar", device: "pc", at: [1, 1], sub: "VLAN 20" },
          { id: "a2", label: "Savdo", device: "pc", at: [2, 1], sub: "VLAN 10" },
          { id: "b2", label: "Kadrlar", device: "pc", at: [3, 1], sub: "VLAN 20" },
        ],
        links: [
          { a: "sw1", b: "sw2", medium: "trunk", label: "Trunk" },
          { a: "sw1", b: "a1" },
          { a: "sw1", b: "b1" },
          { a: "sw2", b: "a2" },
          { a: "sw2", b: "b2" },
        ],
        frames: [
          {
            caption: "1-qavatdagi savdo xodimi (VLAN 10) 2-qavatdagi hamkasbiga yozmoqda. Kadr trunk orqali o'tadi.",
            packets: [{ path: ["a1", "sw1", "sw2", "a2"], label: "VLAN 10" }],
          },
          {
            caption: "Kadrlar bo'limi (VLAN 20) trafigi ham o'sha bitta kabeldan o'tadi.",
            packets: [{ path: ["b1", "sw1", "sw2", "b2"], label: "VLAN 20", tone: "amber" }],
          },
          {
            caption: "Ikkalasi bir vaqtda: bitta trunk kabel, ikki VLAN. Kadrlarni teg ajratib turadi — keyingi qadamda ko'ramiz.",
            packets: [
              { path: ["a1", "sw1", "sw2", "a2"], label: "VLAN 10" },
              { path: ["b1", "sw1", "sw2", "b2"], label: "VLAN 20", tone: "amber" },
            ],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "802.1Q tegi",
      body: "Kadr trunk'ga chiqayotganda switch unga 4 baytli teg qo'shadi. Tegda kadr qaysi VLAN'ga tegishli ekani yoziladi. Narigi switch tegni o'qiydi va kadrni o'sha VLAN portiga, tegni olib tashlab, uzatadi.",
      visual: {
        kind: "encap",
        frames: [
          {
            label: "Access portda",
            caption: "Kompyuterdan kelgan oddiy kadr: tegsiz. Switch uning VLAN'ini port sozlamasidan biladi (VLAN 10).",
            blocks: [
              { id: "dst", text: "Manzil MAC", tone: "cyan", size: 1.3 },
              { id: "src", text: "Manba MAC", tone: "cyan", size: 1.3 },
              { id: "type", text: "Type", tone: "violet", size: 0.9 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 2 },
              { id: "fcs", text: "FCS", tone: "blue", size: 0.9 },
            ],
          },
          {
            label: "Trunk'ga chiqishda",
            caption: "Switch MAC manzillardan keyin 4 baytli 802.1Q tegini qo'shadi (VLAN 10) va FCS'ni qayta hisoblaydi.",
            blocks: [
              { id: "dst", text: "Manzil MAC", tone: "cyan", size: 1.3 },
              { id: "src", text: "Manba MAC", tone: "cyan", size: 1.3 },
              { id: "tag", text: "802.1Q · VLAN 10", tone: "amber", size: 1.4 },
              { id: "type", text: "Type", tone: "violet", size: 0.9 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 2 },
              { id: "fcs2", text: "FCS", tone: "blue", size: 0.9 },
            ],
          },
          {
            label: "Narigi switch'da",
            caption: "SW2 tegni o'qiydi, olib tashlaydi va kadrni VLAN 10 dagi access portga oddiy kadr sifatida uzatadi.",
            blocks: [
              { id: "dst", text: "Manzil MAC", tone: "cyan", size: 1.3 },
              { id: "src", text: "Manba MAC", tone: "cyan", size: 1.3 },
              { id: "type", text: "Type", tone: "violet", size: 0.9 },
              { id: "data", text: "Ma'lumot", tone: "green", size: 2 },
              { id: "fcs3", text: "FCS", tone: "blue", size: 0.9 },
            ],
          },
        ],
      },
    },
    {
      type: "learn",
      title: "Teg ichida nima bor",
      body: "4 baytli tegning har bir maydoni o'z vazifasiga ega. Eng muhimi — 12 bitli VLAN ID: VLAN'lar soni aynan shu sababli 4094 bilan cheklangan.",
      visual: {
        kind: "header",
        title: "802.1Q tegi — 32 bit",
        rowBits: 32,
        fields: [
          {
            name: "TPID",
            bits: 16,
            tone: "amber",
            detail: "0x8100 — «bu kadrda VLAN tegi bor» belgisi. Oddiy kadrda shu joyda EtherType turadi.",
          },
          { name: "PCP", bits: 3, detail: "Ustuvorlik (CoS) 0–7. Ovoz kadrlari odatda 5 bilan belgilanadi." },
          { name: "DEI", short: "D", bits: 1, detail: "Tiqilish bo'lsa, birinchi bo'lib tashlanishi mumkin bo'lgan kadr belgisi." },
          {
            name: "VLAN ID",
            bits: 12,
            tone: "cyan",
            detail: "VLAN raqami. 12 bit = 4096 qiymat; 0 va 4095 zaxiraga olingan, shuning uchun VLAN'lar 1–4094.",
          },
        ],
      },
    },
    {
      type: "input",
      question: "VLAN ID 12 bit. Nechta xil qiymat bo'lishi mumkin? (2^12)",
      answers: ["4096"],
      hint: "2^10 = 1024. 2^12 = 1024 × 4.",
      explanation: "12 bit 4096 xil qiymat beradi (0–4095). 0 va 4095 band, shuning uchun foydalanish mumkin bo'lgan VLAN'lar 1–4094.",
      placeholder: "Son",
    },
    {
      type: "order",
      title: "Kadrning yo'li",
      prompt: "PC1 dan (SW1, VLAN 10) PC2 ga (SW2, VLAN 10) kadr qanday borishini tartiblang.",
      items: [
        "PC1 oddiy, tegsiz kadr yuboradi",
        "SW1 access port bo'yicha kadrni VLAN 10 ga bog'laydi",
        "SW1 kadrni trunk'ga 802.1Q tegi (VLAN 10) bilan chiqaradi",
        "SW2 tegni o'qib, kadrni VLAN 10 portiga yo'naltiradi",
        "SW2 tegni olib tashlab, kadrni PC2 ga yetkazadi",
      ],
    },
    {
      type: "learn",
      title: "Native VLAN",
      body: "Trunk'da bitta VLAN tegsiz o'tadi — u native VLAN deyiladi (standart holatda VLAN 1). Ikki tomonda native VLAN bir xil bo'lishi kerak, aks holda trafik noto'g'ri VLAN'ga tushadi.",
      points: [
        "Native VLAN'ni ishlatilmaydigan VLAN'ga o'zgartiring, masalan 99.",
        "Ikki switch'da ham bir xil qiymat qo'ying.",
      ],
      visual: {
        kind: "flow",
        title: "Native VLAN mismatch: tegsiz kadr boshqa VLAN'ga «sakrab» o'tadi",
        nodes: [
          { id: "sw1", label: "SW1", device: "switch", at: [0.5, 0], sub: "native 1" },
          { id: "sw2", label: "SW2", device: "switch", at: [2.5, 0], sub: "native 99" },
          { id: "pc1", label: "PC1", device: "pc", at: [0, 1], sub: "VLAN 1" },
          { id: "pc2", label: "PC2", device: "pc", at: [3, 1], sub: "VLAN 99" },
        ],
        links: [
          { a: "sw1", b: "sw2", medium: "trunk", label: "Trunk" },
          { a: "sw1", b: "pc1" },
          { a: "sw2", b: "pc2" },
        ],
        frames: [
          {
            caption: "SW1 uchun native — VLAN 1: shu VLAN kadrlari trunk'ga tegsiz chiqadi.",
            packets: [{ path: ["pc1", "sw1", "sw2"], label: "tegsiz", tone: "amber" }],
          },
          {
            caption: "SW2 esa tegsiz kadrni o'zining native VLAN'iga — 99 ga tushiradi. Kadr boshqa VLAN'ga o'tib ketdi: bu ham nosozlik, ham xavfsizlik teshigi.",
            focus: ["sw2"],
            packets: [{ path: ["sw2", "pc2"], label: "VLAN 99 ?!", tone: "red" }],
          },
          {
            caption: "Yechim: ikkala tomonda native VLAN bir xil bo'lsin — masalan, ishlatilmaydigan VLAN 99.",
            focus: ["sw1", "sw2"],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Native VLAN kadrlari trunk orqali qanday o'tadi?",
      options: ["802.1Q tegi bilan", "Tegsiz", "Shifrlangan holda", "Umuman o'tmaydi"],
      answerIndex: 1,
      explanation: "Native VLAN — trunk'dagi yagona tegsiz VLAN. Shuning uchun uning ikki tomonda bir xil bo'lishi muhim.",
    },
    {
      type: "learn",
      title: "Ruxsat etilgan VLAN'lar va DTP",
      body: "Standart holatda trunk barcha VLAN'larni o'tkazadi. Faqat kerakli VLAN'larga ruxsat bering. Bundan tashqari, switch'lar DTP orqali trunk'ni o'zi kelishib olishi mumkin — bu xavfsizlik teshigi.",
      points: [
        "switchport trunk allowed vlan 10,20,99 — faqat shu VLAN'lar.",
        "switchport mode trunk — rejimni qo'lda, aniq belgilash.",
        "switchport nonegotiate — DTP muzokarasini o'chirish.",
      ],
    },
    {
      type: "cli",
      title: "SW1 da trunk sozlang",
      scenario: "SW1 ning GigabitEthernet0/1 porti SW2 ga ulangan. Uni trunk qiling: native VLAN 99, faqat 10, 20 va 99 VLAN'larga ruxsat.",
      lines: [
        { prompt: "SW1>", task: "Imtiyozli rejimga o'ting.", accept: ["enable"], explain: "SW1#." },
        { prompt: "SW1#", task: "Global sozlash rejimiga o'ting.", accept: ["configure terminal"], explain: "SW1(config)#." },
        { prompt: "SW1(config)#", task: "GigabitEthernet0/1 interfeysiga kiring.", accept: ["interface gigabitEthernet0/1"], explain: "SW2 ga qaragan port tanlandi." },
        { prompt: "SW1(config-if)#", task: "Portni trunk rejimiga o'tkazing.", accept: ["switchport mode trunk"], explain: "Port endi barcha VLAN kadrlarini teg bilan tashiydi." },
        { prompt: "SW1(config-if)#", task: "Native VLAN'ni 99 qiling.", accept: ["switchport trunk native vlan 99"], explain: "Tegsiz trafik endi VLAN 1 emas, ishlatilmaydigan VLAN 99 da." },
        { prompt: "SW1(config-if)#", task: "Faqat 10, 20 va 99 VLAN'larga ruxsat bering.", accept: ["switchport trunk allowed vlan 10,20,99"], explain: "Boshqa VLAN'lar trunk orqali o'tmaydi." },
        { prompt: "SW1(config-if)#", task: "DTP muzokarasini o'chiring.", accept: ["switchport nonegotiate"], explain: "Port trunk'ni o'zi kelishmaydi: begona qurilma trunk ocholmaydi." },
        { prompt: "SW1(config-if)#", task: "Imtiyozli rejimga qayting.", accept: ["end"], explain: "SW1#." },
        {
          prompt: "SW1#",
          task: "Trunk holatini tekshiring.",
          accept: ["show interfaces trunk"],
          explain: "Rejim, inkapsulyatsiya, native VLAN va ruxsat etilgan VLAN'lar ko'rinadi.",
          output: [
            "Port     Mode   Encapsulation  Status    Native vlan",
            "Gig0/1   on     802.1q         trunking  99",
            "",
            "Port     Vlans allowed on trunk",
            "Gig0/1   10,20,99",
          ],
        },
      ],
    },
    {
      type: "quiz",
      question: "SW1 da native VLAN 99, SW2 da esa 1. Nima bo'ladi?",
      options: [
        "Hech narsa, farqi yo'q",
        "Native mismatch: tegsiz trafik noto'g'ri VLAN'ga tushadi",
        "Trunk tezlashadi",
        "Barcha VLAN'lar o'chadi",
      ],
      answerIndex: 1,
      explanation: "Tegsiz kadr SW1 da VLAN 99 ga, SW2 da VLAN 1 ga tegishli deb hisoblanadi. Bu ulanish xatolariga va xavfsizlik muammosiga olib keladi; IOS ogohlantirish chiqaradi.",
    },
    {
      type: "learn",
      title: "VTP: qulay, lekin xavfli",
      body: "VTP bitta switch'da yaratilgan VLAN'larni boshqalarga avtomatik tarqatadi. Muammo: tarmoqqa yuqoriroq revision raqamli eski switch ulansa, u butun tarmoqdagi VLAN ro'yxatini o'ziniki bilan almashtirib yuborishi mumkin. Ko'p kompaniyalar shuning uchun VTP'ni transparent rejimda ishlatadi yoki o'chiradi.",
      points: ["Server — VLAN yaratadi va tarqatadi.", "Client — qabul qiladi, o'zi yarata olmaydi.", "Transparent — tarqatishda qatnashmaydi, VLAN'larni lokal saqlaydi."],
      visual: {
        kind: "flow",
        title: "Revision raqami katta eski switch butun tarmoqdagi VLAN'larni o'chiradi",
        nodes: [
          { id: "core", label: "VTP server", device: "switch", at: [1, 0], sub: "rev 12" },
          { id: "sw1", label: "Client", device: "switch", at: [0, 1] },
          { id: "old", label: "Eski switch", device: "switch", at: [1, 1], sub: "rev 15" },
          { id: "sw2", label: "Client", device: "switch", at: [2, 1] },
        ],
        links: [
          { a: "core", b: "sw1", medium: "trunk" },
          { a: "core", b: "sw2", medium: "trunk" },
          { a: "core", b: "old", medium: "trunk" },
        ],
        frames: [
          {
            caption: "Server VLAN ro'yxatini klientlarga tarqatadi. Hammasi joyida.",
            packets: [
              { path: ["core", "sw1"], label: "rev 12", tone: "green" },
              { path: ["core", "sw2"], label: "rev 12", tone: "green" },
            ],
            table: { title: "Har switch'dagi VLAN'lar", rows: ["1, 10, 20, 30"] },
          },
          {
            caption: "Laboratoriyadan eski switch keltirib ulandi: unda faqat VLAN 1, lekin revision 15 — kattaroq.",
            packets: [{ path: ["old", "core"], label: "rev 15", tone: "red" }],
            table: { title: "Har switch'dagi VLAN'lar", rows: ["1, 10, 20, 30"] },
          },
          {
            caption: "Hamma switch «yangiroq» ro'yxatni qabul qiladi: VLAN 10, 20, 30 o'chdi — butun ofis tarmoqsiz qoldi.",
            packets: [
              { path: ["core", "sw1"], label: "rev 15", tone: "red" },
              { path: ["core", "sw2"], label: "rev 15", tone: "red" },
            ],
            table: { title: "Har switch'dagi VLAN'lar", rows: ["faqat 1"] },
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Omborxonadan olingan eski switch tarmoqqa ulandi va barcha switch'lardagi VLAN'lar yo'qoldi. Eng ehtimoliy sabab?",
      options: ["STP", "VTP: eski switch'ning revision raqami yuqoriroq edi", "DHCP snooping", "Native VLAN"],
      answerIndex: 1,
      explanation: "VTP eng katta revision raqamli bazani to'g'ri deb qabul qiladi. Yangi switch'ni ulashdan oldin uni transparent qiling yoki revision'ni nolga tushiring.",
    },
    {
      type: "type",
      title: "Qo'l xotirasi: trunk holati",
      prompt: "Trunk portlarni ko'rsatadigan buyruqni yozing.",
      options: [
        { command: "show interfaces trunk", os: "To'liq" },
        { command: "sh int trunk", os: "Qisqa" },
      ],
      reps: 3,
    },
    {
      type: "lab",
      title: "Packet Tracer: ikki switch, bitta trunk",
      tasks: [
        "2-darsdagi topologiyaga ikkinchi 2960 switch qo'shing va ularni Gig0/1 portlari orqali ulang.",
        "SW2 ga ham 2 ta PC ulang: biri VLAN 10 (192.168.10.13), biri VLAN 20 (192.168.20.13).",
        "Ikkala switch'da VLAN 10, 20, 99 ni yarating va Gig0/1 ni trunk qiling (native 99).",
        "SW1 dagi PC1 dan SW2 dagi VLAN 10 PC'siga ping qiling.",
      ],
      commands: {
        mode: "sequence",
        items: [
          { command: "vlan 99", note: "Native uchun VLAN'ni ikkala switch'da yarating (name NATIVE)." },
          { command: "interface gigabitEthernet0/1", note: "Switch'lararo portni tanlaydi." },
          { command: "switchport mode trunk", note: "Trunk rejimini yoqadi." },
          { command: "switchport trunk native vlan 99", note: "Native VLAN — ikki tomonda bir xil." },
          { command: "show interfaces trunk", note: "Status «trunking» va native 99 ekanini tekshiradi." },
        ],
      },
      expected: "VLAN 10 dagi PC'lar turli switch'larda bo'lsa ham bir-biriga ping qiladi. VLAN 10 dan VLAN 20 ga ping hali ishlamaydi.",
    },
    {
      type: "practice",
      title: "Teglangan kadrni chizing",
      instructions: [
        "Qog'ozga Ethernet kadrini chizing: Destination MAC, Source MAC, Type, ma'lumot, FCS.",
        "802.1Q tegini to'g'ri joyga qo'shing va ichiga VLAN ID ni yozing.",
        "Kadr qayerda teg oladi, qayerda tegini yo'qotadi — strelkalar bilan ko'rsating.",
      ],
    },
  ],
};
