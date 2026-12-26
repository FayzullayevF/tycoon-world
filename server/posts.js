// Kanal uchun tayyor postlar: rasm (public/img/post/KEY.jpg) + qisqa matn + o'yinni to'g'ridan-to'g'ri ochadigan tugma.
// Admin botga /posts yozadi → har bir post oldindan ko'rinadi, "📢 Kanalga" bosilsa kanalga yuboriladi.
export const POSTS = [
  { key: 'tycoon', title: '🏙 Tycoon World', text: "Shaharlarni sotib ol, uylar va mehmonxonalar qur, ijara yig'! Do'stlaring bilan yoki botlarga qarshi 2–6 kishi bo'lib o'yna, savdo qil, auksionda yut va raqiblarni bankrot qil. Har o'yin — yangi strategiya. Kim eng boy tadbirkor bo'ladi? Hoziroq kir va isbotla!" },
  { key: 'caravan', title: '🎲 Ludo 2', text: "Hammaga tanish Ludo — yangi ko'rinishda! Zar tashla, tuyalaringni sahro yo'lidan olib o'tib, karvonsaroyga birinchi bo'lib yetkaz. Raqibning tuyasini urib, boshiga qaytar! 2–4 kishi: do'stlar bilan, guruhda yoki tasodifiy raqiblar bilan. Omad va aql birga kerak bo'ladigan o'yin!" },
  { key: 'durak', title: '🃏 Durak', text: "Hammaning sevimli karta o'yini endi 3D stolda! Podkidnoy yoki Perevodnoy — o'zing tanla. 2–6 kishi bo'lib do'stlar bilan, guruhda yoki botlarga qarshi o'yna. Chiroyli kartalar, reyting va kunlik sovg'alar seni kutmoqda. Kim oxirgi durak bo'lib qoladi? Kartalarni tarqatamiz!" },
  { key: 'sea', title: '⚓ Dengiz Jangi+', text: "Klassik dengiz jangi — kuchaytirilgan versiyada! Kemalaringni joylashtir, raqib flotini top va cho'ktir. Bomba, radar va torpeda yordamida jangni o'z foydangga hal qil. Do'stingni chaqir yoki tasodifiy raqib bilan bellash. Har bir zarba — hayajon! Admiral bo'lishga tayyormisan?" },
  { key: 'boom', title: '💣 Portla!', text: "Kulgili va hayajonli karta o'yini! Navbat bilan karta tort — lekin bomba chiqib qolmasin! Maxsus kartalar bilan raqiblarni chalg'it, navbatni o'tkazib yubor yoki bombani zararsizlantir. 2–5 kishi bo'lib do'stlar bilan o'yna. Oxirgi qolgan g'olib! Asabing mustahkammi? Sinab ko'r!" },
  { key: 'blast', title: '🧱 Blok Master', text: "Oddiy, lekin to'xtab bo'lmaydigan jumboq! Bloklarni taxtaga joyla, qator yoki ustunni to'ldir va portlat. Ketma-ket portlatib, katta ochko va kombo yig'. Internet sekin bo'lsa ham bemalol o'ynaysan. Rekordingni yangila va reytingda birinchi o'ringa chiq. Bir urinib ko'r — to'xtay olmaysan!" },
  { key: 'match', title: '🐼 Animal Match', text: "Yoqimli hayvonlar bilan diqqat va tezlik o'yini! Bir xil rasmlarni topib ula va taxtani tozala. Har bosqich qiyinlashib boradi, vaqt esa cheklangan. Maslahat va aralashtirish yordamchilaring bor. Bolalar ham, kattalar ham uchun ajoyib dam olish. Nechta bosqichdan o'ta olasan?" },
  { key: 'g2048', title: '🔢 2048', text: "Afsonaviy raqamlar jumbog'i! Plitkalarni surib, bir xil raqamlarni birlashtir: 2+2=4, 4+4=8… va 2048 gacha! Oson o'rganiladi, lekin usta bo'lish qiyin. Xato qilsang — orqaga qaytarish va bolg'a yordam beradi. Rekordingni do'stlaring bilan solishtir. Miyangni charxla!" },
  { key: 'sudoku', title: '🧩 Sudoku', text: "Mantiq ishqibozlari uchun klassik Sudoku! To'rtta daraja: oson, o'rta, qiyin va ekspert. Har bir jumboqning faqat bitta to'g'ri yechimi bor. Qiynalsang — maslahat ol, xatolaring uchun hayotlar bor. Har kuni bir jumboq — xotira va diqqat uchun eng yaxshi mashq. Qani, yechib ko'r!" },
];

export function postCaption(p) {
  return `<b>${p.title}</b>\n\n${p.text}\n\n👇 <b>O'ynash uchun pastdagi tugmani bosing</b>`;
}
export function postLink(bot, key) {
  return `https://t.me/${bot}?startapp=g_${key}`;
}
