import type { Lesson } from "../types";

export const hardwareTour: Lesson = {
  id: "hardware-tour",
  title: "Tarmoq uskunalari: real qurilmalar bilan tanishuv",
  summary:
    "Server shkafi, switch, router, uy routeri va optik modullarni rasmda qismma-qism ko'rasiz: qaysi port nima uchun, chiroqlar nima deydi, paket qaysi qurilmalardan o'tadi.",
  estimatedMinutes: 35,
  goals: [
    "Server shkafidagi har bir qurilmani nomi va vazifasi bilan taniysiz",
    "Switch va router portlarini (RJ45, SFP, konsol, USB) bir-biridan farqlaysiz",
    "Uy routerida WAN va LAN portlarini topib, kabelni to'g'ri ulaysiz",
    "Port chiroqlariga qarab ulanish holatini o'qiysiz",
  ],
  requires: "Uyingizdagi Wi-Fi router (amaliy mashq uchun)",
  recap: [
    "Patch panel binodagi kabellarni yig'adi, patch-kord esa uni switch portiga ulaydi.",
    "SFP — optika yoki uzoq masofa uchun almashtiriladigan modul; konsol port — tarmoqsiz, birinchi sozlash uchun.",
    "Uy routerida provayder kabeli WAN (internet) portiga, kompyuterlar LAN portlariga ulanadi.",
    "Port chirog'i yonmasa — avval kabel va qurilmani tekshiring: bu 1-qatlam muammosi.",
  ],
  steps: [
    {
      type: "learn",
      title: "Server shkafi: tarmoq qayerda yashaydi",
      body: "Ofis tarmog'i odatda bitta metall shkafda (rack) yig'iladi. Qurilmalar standart o'lchamda: balandligi 1U = 4,45 sm. Rasmda yuqoridan pastga har bir qurilmani ko'rib chiqing — tanishuv o'zi yuradi, xohlasangiz raqamni bosing.",
      visual: {
        kind: "device",
        model: "rack",
        title: "Kichik ofisning server shkafi",
        parts: [
          {
            id: "patch",
            label: "Patch panel",
            text: "Devordagi rozetkalardan keladigan barcha kabellar shu yerda tugaydi. O'zi hech narsa «o'ylamaydi» — bu tartibli ulanish nuqtasi. Har port raqamlangan: masalan, 12-port = 3-xonadagi rozetka.",
          },
          {
            id: "manager",
            label: "Kabel tartiblagich",
            text: "Patch-kordlarni tartibli yo'naltiradi. Chalkash kabellar nosozlikni topishni soatlarga cho'zadi, shuning uchun tartib — professionallik belgisi.",
          },
          {
            id: "switch",
            label: "Switch",
            text: "Patch paneldan qisqa patch-kord bilan ulanadi. Ofisdagi barcha kompyuter, printer va telefonlarni bitta tarmoqqa birlashtiradi.",
          },
          {
            id: "router",
            label: "Router",
            text: "Ofis tarmog'ini provayder bilan, ya'ni internet bilan bog'laydi. Turli tarmoqlar orasida paketlarni yo'naltiradi.",
          },
          {
            id: "firewall",
            label: "Firewall",
            text: "Tashqaridan va ichkaridan keladigan trafikni qoidalar bo'yicha tekshiradi: ruxsat etilganini o'tkazadi, qolganini to'xtatadi.",
          },
          {
            id: "server",
            label: "Serverlar",
            text: "Fayl, pochta, sayt yoki buxgalteriya kabi xizmatlarni beradi. Old tomonda almashtiriladigan disklar, har birining holat chirog'i bor: to'q sariq — disk nosoz.",
          },
          {
            id: "ups",
            label: "UPS",
            text: "Uzluksiz quvvat manbai: elektr o'chganda batareyadan bir necha daqiqa quvvat beradi. Shu vaqtda qurilmalar to'g'ri o'chadi yoki generator yoqiladi.",
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "3-xonadagi rozetkadan kelgan kabel shkafda birinchi navbatda qayerga ulanadi?",
      options: ["Patch panelga", "To'g'ridan-to'g'ri routerga", "UPS'ga", "Serverga"],
      answerIndex: 0,
      explanation:
        "Binodagi doimiy kabellar patch panelda tugaydi. Undan qisqa patch-kord bilan switch portiga ulanadi — kerak bo'lsa portni almashtirish bir daqiqalik ish.",
    },
    {
      type: "learn",
      title: "Switch: old panel",
      body: "Switch — ofisdagi eng ko'p uchraydigan qurilma. Uning old panelida to'rt narsa bor: holat chiroqlari, mis portlar, optik uplink portlar va konsol port.",
      visual: {
        kind: "device",
        model: "switch",
        title: "24 portli switch (old tomoni)",
        parts: [
          {
            id: "leds",
            label: "Holat chiroqlari",
            text: "SYST — qurilmaning umumiy holati: yashil — hammasi joyida, to'q sariq — nosozlik. Yonidagilar quvvat bloki va ventilyator holatini ko'rsatadi.",
          },
          {
            id: "mode",
            label: "Mode tugmasi",
            text: "Port chiroqlari nimani ko'rsatishini almashtiradi: holat, tezlik, duplex yoki PoE. Ba'zi modellarda uzoq bosib turish sozlamani o'chiradi — ehtiyot bo'ling!",
          },
          {
            id: "ports",
            label: "RJ45 portlar (1–24)",
            text: "Kompyuter, printer, IP telefon va kirish nuqtalari shu yerga mis kabel bilan ulanadi. Port chirog'i yonsa — ulanish bor, miltillasa — ma'lumot ketyapti.",
          },
          {
            id: "uplinks",
            label: "SFP uplink portlar",
            text: "Bo'sh uyalar: ichiga SFP modul qo'yiladi. Odatda boshqa switch yoki yadro tarmog'iga optika orqali ulanish uchun, ko'pincha 1 yoki 10 Gbit/s.",
          },
          {
            id: "console",
            label: "Konsol port",
            text: "Havorang RJ45, lekin bu tarmoq porti emas! Noutbukdan maxsus konsol kabel bilan qurilmaning buyruqlar qatoriga to'g'ridan-to'g'ri kiriladi. Yangi qurilmani sozlash shu yerdan boshlanadi.",
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Qutidan yangi chiqqan switch'ni sozlash kerak, unda hali IP manzil yo'q. Qaysi portdan foydalanasiz?",
      options: ["1-RJ45 port", "SFP uplink", "Konsol port", "Mode tugmasi"],
      answerIndex: 2,
      explanation:
        "IP manzil bo'lmagani uchun tarmoq orqali kirib bo'lmaydi. Konsol port kompyuterni qurilmaga to'g'ridan-to'g'ri ulaydi va tarmoqqa bog'liq emas.",
    },
    {
      type: "learn",
      title: "Router: orqa panel",
      body: "Korxona routerining paneli switch'nikidan farq qiladi: portlar kam, lekin har biri alohida tarmoqqa qaraydi. Kengaytirish uyalari esa yangi port turlarini qo'shish imkonini beradi.",
      visual: {
        kind: "device",
        model: "router",
        title: "Ofis routeri (orqa tomoni)",
        parts: [
          {
            id: "power",
            label: "Quvvat",
            text: "Elektr kabeli uyasi va yoqish tugmasi. Muhim tarmoqlarda ikkinchi, zaxira quvvat bloki ham qo'yiladi.",
          },
          {
            id: "slots",
            label: "Kengaytirish uyalari",
            text: "Qopqoqli bo'sh uyalar (NIM). Bu yerga qo'shimcha switch portlari, 4G/LTE yoki boshqa WAN moduli qo'yiladi — router yangi imkoniyatga ega bo'ladi.",
          },
          {
            id: "console",
            label: "Konsol port",
            text: "Havorang RJ45 va yonida mini-USB. Switch'dagidek: tarmoqsiz, to'g'ridan-to'g'ri sozlash uchun.",
          },
          {
            id: "usb",
            label: "USB port",
            text: "Fleshkaga konfiguratsiya nusxasini saqlash yoki qurilmaga yangi dasturiy ta'minot (IOS) yuklash uchun.",
          },
          {
            id: "ports",
            label: "GE portlar",
            text: "Gi0/0/0, Gi0/0/1… Har port — alohida tarmoq: biri provayderga (WAN), boshqasi ofis switch'iga (LAN). Yonidagi SFP uyalari optika uchun.",
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Routerning Gi0/0/0 porti provayderga ulangan. Ofis switch'i qaysi portga ulanadi?",
      options: ["Gi0/0/0 ga, provayder bilan birga", "Boshqa GE portga, masalan Gi0/0/1", "Konsol portga", "USB portga"],
      answerIndex: 1,
      explanation:
        "Router har bir porti orqali alohida tarmoqqa qaraydi: bir port — internet, ikkinchisi — ichki tarmoq. Router shu ikki tarmoq orasida paketlarni yo'naltiradi.",
    },
    {
      type: "learn",
      title: "Uy routeri: hammasi bitta qutida",
      body: "Uydagi Wi-Fi router aslida to'rt qurilmaning birikmasi: router, kichik switch, Wi-Fi kirish nuqtasi va oddiy firewall. Orqa paneliga qarang.",
      visual: {
        kind: "device",
        model: "home-router",
        title: "Uy Wi-Fi routeri (orqa tomoni)",
        parts: [
          {
            id: "antennas",
            label: "Antennalar",
            text: "Wi-Fi signalini tarqatadi. Antennalarni turli yo'nalishda (biri tik, biri qiya) qo'yish qamrovni yaxshilaydi.",
          },
          {
            id: "power",
            label: "Quvvat",
            text: "Adapter uyasi va yoqish tugmasi. «O'chirib-yoqish» ko'p muammoni vaqtincha yo'qotadi, lekin sababini topmaydi.",
          },
          {
            id: "reset",
            label: "Reset va WPS",
            text: "Teshikchadagi Reset'ni 10 soniya bosib tursangiz, BARCHA sozlamalar zavod holatiga qaytadi (Wi-Fi paroli ham). WPS — qurilmani parolsiz ulash tugmasi; xavfsizlik uchun uni o'chirib qo'yish tavsiya etiladi.",
          },
          {
            id: "wan",
            label: "WAN (Internet)",
            text: "Ko'pincha ko'k rangda. Provayder kabeli yoki optik modem (ONT) shu yerga ulanadi. Bu port tashqi dunyoga qaraydi.",
          },
          {
            id: "lan",
            label: "LAN portlar (1–4)",
            text: "Ko'pincha sariq. Bu ichki kichik switch: kompyuter, televizor yoki o'yin pristavkasini kabel bilan ulash uchun.",
          },
          {
            id: "usb",
            label: "USB",
            text: "Printer yoki disk ulasangiz, u butun uy tarmog'iga ochiladi.",
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Provayder ustasi kabelni xato qilib LAN 1 portga ulab ketdi. Nima bo'ladi?",
      options: [
        "Internet tezroq ishlaydi",
        "Internet ishlamaydi: router bu kabelni tashqi tarmoq deb tanimaydi",
        "Hech narsa o'zgarmaydi",
        "Faqat Wi-Fi o'chadi",
      ],
      answerIndex: 1,
      explanation:
        "Router faqat WAN portini internetga qaragan deb biladi: provayderdan manzil olish, NAT va firewall shu port uchun ishlaydi. Kabelni WAN portiga o'tkazing.",
    },
    {
      type: "learn",
      title: "SFP, optika va mis: ulagichlarni taniymiz",
      body: "Switch'ning SFP uyasiga qo'yiladigan modul va unga ulanadigan kabellar. Kabel rangiga qarab ham ko'p narsani bilish mumkin.",
      visual: {
        kind: "device",
        model: "optics",
        title: "Modul, ulagichlar va kabellar",
        parts: [
          {
            id: "sfp",
            label: "SFP modul",
            text: "Almashtiriladigan transiver: elektr signalni yorug'likka aylantiradi. Bir uchi switch ichiga kiradi, ikkinchisida LC ulagich uyasi bor. Ilgagi (bail) tortib chiqariladi.",
          },
          {
            id: "lc",
            label: "LC dupleks ulagich",
            text: "Ikkita kichik ulagich: biri yuborish (TX), biri qabul qilish (RX) uchun. Bir tomonning TX'i ikkinchi tomonning RX'iga borishi kerak — almashib qolsa, link ko'tarilmaydi.",
          },
          {
            id: "smf",
            label: "Single-mode (sariq)",
            text: "Ingichka yadro, lazer, o'nlab kilometrgacha. Binolar va shaharlar orasida ishlatiladi.",
          },
          {
            id: "mmf",
            label: "Multimode (moviy)",
            text: "OM3/OM4 — yo'g'onroq yadro, yuzlab metrgacha. Bitta bino yoki data-markaz ichida.",
          },
          {
            id: "rj45",
            label: "RJ45 mis kabel",
            text: "Oddiy Ethernet patch-kord: 100 metrgacha. Ish o'rinlari va shkaf ichidagi ulanishlar uchun.",
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "SFP modul o'rnatildi, optik kabel ulandi, lekin port chirog'i yonmayapti. Birinchi nimani tekshirasiz?",
      options: [
        "Kompyuterdagi brauzerni",
        "LC ulagichda TX/RX almashib qolmaganini va tola turi modulga mosligini",
        "UPS batareyasini",
        "Wi-Fi parolini",
      ],
      answerIndex: 1,
      explanation:
        "Optikada link yo'qligining eng ko'p sababi — TX/RX almashinishi yoki tola turining (SMF/MMF) modulga mos kelmasligi. Bu 1-qatlam: avval fizikani tekshiring.",
    },
    {
      type: "learn",
      title: "Chiroqlar nima deydi",
      body: "Port chiroqlari — eng tez diagnostika vositasi. Kompyuterning tarmoq kartasida ham, switch portida ham ular bir xil ma'noni bildiradi.",
      visual: {
        kind: "compare",
        columns: [
          { title: "O'chiq", tone: "muted" },
          { title: "Yashil, yonib turibdi", tone: "green" },
          { title: "Yashil, miltillaydi", tone: "green" },
          { title: "To'q sariq", tone: "amber" },
        ],
        rows: [
          {
            label: "Ma'nosi",
            values: [
              "Ulanish (link) yo'q",
              "Link bor, hozir trafik yo'q",
              "Link bor, ma'lumot ketyapti",
              "Port bloklangan yoki xatolik (STP, err-disabled, PoE)",
            ],
          },
          {
            label: "Nima qilish kerak",
            values: [
              "Kabel, ulagich va narigi qurilmani tekshiring",
              "Hech narsa — normal holat",
              "Hech narsa — normal holat",
              "Switch'da port holatini ko'ring: show interfaces status",
            ],
          },
        ],
      },
    },
    {
      type: "quiz",
      question: "Kompyuterni switch'ga uladingiz, ikkala tomonda ham port chirog'i o'chiq. Muammo qaysi qatlamda bo'lishi ehtimoli katta?",
      options: ["1-qatlam (fizik)", "3-qatlam (IP)", "7-qatlam (ilova)", "DNS"],
      answerIndex: 0,
      explanation:
        "Chiroq yonmasa — signal ham yo'q. IP yoki DNS haqida o'ylashdan oldin kabelni, ulagichni va portni almashtirib ko'ring.",
    },
    {
      type: "learn",
      title: "Hammasini birlashtiramiz: paket yo'li",
      body: "Endi kichik ofisda kompyuterdan internetga ketayotgan bitta paketni kuzatamiz. U yo'lda nechta qurilmadan o'tishini sanang.",
      visual: {
        kind: "flow",
        title: "Kompyuter va telefondan internetga paket yo'li",
        nodes: [
          { id: "pc", label: "Kompyuter", device: "pc", at: [0, 0], sub: "192.168.1.10" },
          { id: "sw", label: "Switch", device: "switch", at: [1, 0] },
          { id: "fw", label: "Firewall", device: "firewall", at: [2, 0] },
          { id: "rt", label: "Router", device: "router", at: [3, 0] },
          { id: "phone", label: "Telefon", device: "phone", at: [0, 1] },
          { id: "ap", label: "Kirish nuqtasi", device: "ap", at: [1, 1] },
          { id: "net", label: "Internet", device: "cloud", at: [3, 1] },
        ],
        links: [
          { a: "pc", b: "sw" },
          { a: "sw", b: "fw" },
          { a: "fw", b: "rt" },
          { a: "rt", b: "net", medium: "fiber" },
          { a: "sw", b: "ap" },
          { a: "phone", b: "ap", medium: "wireless" },
        ],
        frames: [
          {
            caption: "Kompyuter brauzerda sayt ochdi. Paket hosil bo'ldi va mis kabel orqali switch'ga yo'l oldi.",
            focus: ["pc"],
            packets: [{ path: ["pc", "sw"], label: "Paket" }],
          },
          {
            caption: "Switch paketni qabul qilib, firewall ulangan portga yo'naltiradi.",
            focus: ["sw"],
            packets: [{ path: ["sw", "fw"], label: "Paket" }],
          },
          {
            caption: "Firewall qoidalarni tekshiradi: saytga chiqishga ruxsat bor — paket routerga o'tadi.",
            focus: ["fw"],
            packets: [{ path: ["fw", "rt"], label: "Paket" }],
          },
          {
            caption: "Router paketni optik kanal orqali provayderga, ya'ni internetga yuboradi.",
            focus: ["rt"],
            packets: [{ path: ["rt", "net"], label: "Paket" }],
          },
          {
            caption: "Javob xuddi shu yo'l bilan teskari qaytadi va kompyuterda sahifa ochiladi.",
            focus: ["pc"],
            packets: [{ path: ["net", "rt", "fw", "sw", "pc"], label: "Javob", tone: "green" }],
          },
          {
            caption: "Telefon simsiz ulangan: uning paketi avval havo orqali kirish nuqtasiga, so'ng kabel bilan switch'ga boradi.",
            focus: ["phone", "ap"],
            packets: [{ path: ["phone", "ap", "sw"], label: "Wi-Fi", tone: "violet" }],
          },
        ],
      },
    },
    {
      type: "order",
      title: "Kabel yo'lini tartiblang",
      prompt: "Ish stolidagi kompyuterdan internetgacha bo'lgan fizik yo'lni tartib bilan bosing.",
      items: [
        "Kompyuterning tarmoq kartasi",
        "Ish stolidagi patch-kord",
        "Devordagi rozetka",
        "Shkafdagi patch panel",
        "Switch",
        "Router",
        "Provayder kabeli (WAN)",
      ],
    },
    {
      type: "practice",
      title: "Uyingizdagi routerni o'rganing",
      instructions: [
        "Routerni orqa tomondan ko'ring va WAN (internet) portini toping: unga qaysi kabel ulangan?",
        "LAN portlarini sanang. Qaysilari band?",
        "Chiroqlarga qarang: qaysisi yonib turibdi, qaysisi miltillayapti?",
        "Reset teshikchasini toping — lekin uni BOSMANG!",
        "Qog'ozga orqa panelni chizib, har portga nom yozing.",
      ],
      seconds: 300,
    },
  ],
};
