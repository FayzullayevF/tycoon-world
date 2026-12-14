// Doska shabloni: 24 katak. Narxlar barcha xaritalarda bir xil, faqat nomlar o'zgaradi.
// kind: start | prop | chance | tax | rail | jail | free | gotojail

export const BOARD = [
  { kind: 'start' },                       // 0
  { kind: 'prop', g: 0, i: 0, price: 60 },  // 1
  { kind: 'chance' },                      // 2
  { kind: 'prop', g: 0, i: 1, price: 60 },  // 3
  { kind: 'tax', amount: 100 },            // 4
  { kind: 'rail', i: 0, price: 200 },      // 5
  { kind: 'jail' },                        // 6
  { kind: 'prop', g: 1, i: 0, price: 100 }, // 7
  { kind: 'prop', g: 1, i: 1, price: 120 }, // 8
  { kind: 'prop', g: 2, i: 0, price: 140 }, // 9
  { kind: 'prop', g: 2, i: 1, price: 160 }, // 10
  { kind: 'rail', i: 1, price: 200 },      // 11
  { kind: 'free' },                        // 12
  { kind: 'prop', g: 3, i: 0, price: 180 }, // 13
  { kind: 'chance' },                      // 14
  { kind: 'prop', g: 3, i: 1, price: 200 }, // 15
  { kind: 'prop', g: 4, i: 0, price: 220 }, // 16
  { kind: 'rail', i: 2, price: 200 },      // 17
  { kind: 'gotojail' },                    // 18
  { kind: 'prop', g: 4, i: 1, price: 240 }, // 19
  { kind: 'chance' },                      // 20
  { kind: 'prop', g: 5, i: 0, price: 280 }, // 21
  { kind: 'prop', g: 5, i: 1, price: 320 }, // 22
  { kind: 'rail', i: 3, price: 200 },      // 23
];

export const GROUP_COLORS = ['#9A6A48', '#4FB3E8', '#D9468F', '#F08A24', '#E5484D', '#5B7CF0'];
export const JAIL_POS = 6;
export const START_BONUS = 200;
export const START_MONEY = 1500;
export const JAIL_FEE = 50;

// vip: false — hamma uchun tekin, true — faqat VIP.
// alias: Wikipedia'dan rasm qidirish uchun inglizcha nom (bo'lmasa joy nomining o'zi ishlatiladi)
// wiki: qaysi Wikipedia'dan qidirish (en | ru)
export const MAPS = {
  uz: {
    id: 'uz', code: 'UZ', vip: false, color: '#1E6B4F', wiki: 'en',
    name: { uz: "O'zbekiston", ru: 'Узбекистан', en: 'Uzbekistan' },
    cities: ['Buxoro', 'Samarqand', 'Toshkent'],
    cityAlias: ['Bukhara', 'Samarkand', 'Tashkent'],
    groups: [
      ['Labi Hovuz', "Ark qal'asi"],
      ['Poi Kalon', 'Sitorai Mohi Xosa'],
      ['Siyob bozori', 'Shohi Zinda'],
      ['Bibixonim', 'Registon'],
      ['Chorsu', 'Amir Temur xiyoboni'],
      ['Magic City', 'Tashkent City'],
    ],
    alias: {
      'Labi Hovuz': 'Lyabi-Hauz', "Ark qal'asi": 'Ark of Bukhara', 'Poi Kalon': 'Po-i-Kalyan', 'Sitorai Mohi Xosa': 'Sitorai Mokhi-Khosa',
      'Siyob bozori': 'Siab Bazaar', 'Shohi Zinda': 'Shah-i-Zinda', Bibixonim: 'Bibi-Khanym Mosque', Registon: 'Registan',
      Chorsu: 'Chorsu Bazaar', 'Amir Temur xiyoboni': 'Amir Timur Square', 'Magic City': 'Magic City Tashkent', 'Tashkent City': 'Tashkent City Park',
    },
    rails: ['Vokzal', 'Metro', 'Afrosiyob', 'Aeroport'],
  },
  uz2: {
    id: 'uz2', code: 'UZ', vip: false, color: '#2C7A63', wiki: 'en',
    name: { uz: "O'zbekiston: Xiva va Vodiy", ru: 'Узбекистан: Хива и Долина', en: 'Uzbekistan: Khiva & Valley' },
    cities: ['Xiva', "Qo'qon", 'Shahrisabz'],
    cityAlias: ['Khiva', 'Kokand', 'Shahrisabz'],
    groups: [
      ['Kalta Minor', "Ichan Qal'a"],
      ["Islom Xo'ja minorasi", 'Toshhovli saroyi'],
      ["Norbo'tabiy madrasasi", 'Dahmai Shohon'],
      ['Jome masjidi', "Xudoyorxon o'rdasi"],
      ['Dorut Tilovat', 'Dorus Saodat'],
      ["Ko'k Gumbaz", 'Oqsaroy'],
    ],
    alias: {
      'Kalta Minor': 'Kalta Minor', "Ichan Qal'a": 'Itchan Kala', "Islom Xo'ja minorasi": 'Islam Khoja Minaret', 'Toshhovli saroyi': 'Tash Hauli',
      "Norbo'tabiy madrasasi": 'Norbutabek Madrasa', 'Dahmai Shohon': 'Dakhma-i-Shakhon', 'Jome masjidi': 'Juma Mosque Kokand',
      "Xudoyorxon o'rdasi": 'Palace of Khudayar Khan', 'Dorut Tilovat': 'Dorut Tilovat', 'Dorus Saodat': 'Dorus-Saodat',
      "Ko'k Gumbaz": 'Kok Gumbaz Mosque Shahrisabz', Oqsaroy: 'Ak-Saray Palace',
    },
    rails: ['Avtovokzal', 'Poyezd', 'Afrosiyob', 'Aeroport'],
  },
  ru: {
    id: 'ru', code: 'RU', vip: false, color: '#7A2A31', wiki: 'ru',
    name: { uz: 'Rossiya', ru: 'Россия', en: 'Russia' },
    cities: ['Казань', 'Санкт-Петербург', 'Москва'],
    cityAlias: ['Казань', 'Санкт-Петербург', 'Москва'],
    groups: [
      ['Улица Баумана', 'Озеро Кабан'],
      ['Кул-Шариф', 'Казанский Кремль'],
      ['Невский проспект', 'Петропавловка'],
      ['Эрмитаж', 'Исаакиевский собор'],
      ['Арбат', 'ГУМ'],
      ['Красная площадь', 'Москва-Сити'],
    ],
    alias: { 'Петропавловка': 'Петропавловская крепость', 'Озеро Кабан': 'Кабан (озеро)', 'Кул-Шариф': 'Кул-Шариф (мечеть)' },
    rails: ['Вокзал', 'Метро', 'Сапсан', 'Аэропорт'],
  },
  kz: {
    id: 'kz', code: 'KZ', vip: false, color: '#1F6C8C', wiki: 'en',
    name: { uz: "Qozog'iston", ru: 'Казахстан', en: 'Kazakhstan' },
    cities: ['Shymkent', 'Almaty', 'Astana'],
    cityAlias: ['Shymkent', 'Almaty', 'Astana'],
    groups: [
      ['Ordabasy', 'Shymkent Arbat'],
      ['Dendropark', 'Kazygurt'],
      ['Zhibek Zholy', 'Zelyony Bazar'],
      ['Medeu', 'Kok-Tobe'],
      ['Khan Shatyr', 'Mangilik El'],
      ['Baiterek', 'Ak Orda'],
    ],
    alias: { Ordabasy: 'Ordabasy Square', 'Zelyony Bazar': 'Green Bazaar Almaty', 'Mangilik El': 'Mangilik El Avenue', 'Ak Orda': 'Akorda Presidential Palace', Baiterek: 'Bayterek tower' },
    rails: ['Vokzal', 'Metro', 'Talgo', 'Aeroport'],
  },
  tr: {
    id: 'tr', code: 'TR', vip: true, color: '#8C2C2C', wiki: 'en',
    name: { uz: 'Turkiya', ru: 'Турция', en: 'Türkiye' },
    cities: ['İzmir', 'Antalya', 'İstanbul'],
    cityAlias: ['Izmir', 'Antalya', 'Istanbul'],
    groups: [
      ['Kemeraltı', 'Saat Kulesi'],
      ['Kordon', 'Alsancak'],
      ['Kaleiçi', 'Konyaaltı'],
      ['Düden Şelalesi', 'Lara Plajı'],
      ['Kapalıçarşı', 'Galata Kulesi'],
      ['Ayasofya', 'Boğaziçi'],
    ],
    alias: { 'Saat Kulesi': 'Izmir Clock Tower', 'Düden Şelalesi': 'Düden Waterfalls', 'Lara Plajı': 'Lara Beach', Kapalıçarşı: 'Grand Bazaar', 'Galata Kulesi': 'Galata Tower', Ayasofya: 'Hagia Sophia', 'Boğaziçi': 'Bosphorus' },
    rails: ['Gar', 'Metro', 'Vapur', 'Havalimanı'],
  },
  ae: {
    id: 'ae', code: 'AE', vip: true, color: '#7A6420', wiki: 'en',
    name: { uz: 'BAA', ru: 'ОАЭ', en: 'UAE' },
    cities: ['Sharjah', 'Abu Dhabi', 'Dubai'],
    cityAlias: ['Sharjah', 'Abu Dhabi', 'Dubai'],
    groups: [
      ['Al Noor Mosque', 'Al Qasba'],
      ['Sharjah Aquarium', 'Al Majaz'],
      ['Corniche', 'Qasr Al Watan'],
      ['Louvre Abu Dhabi', 'Sheikh Zayed Mosque'],
      ['Dubai Marina', 'Dubai Mall'],
      ['Palm Jumeirah', 'Burj Khalifa'],
    ],
    alias: { 'Al Majaz': 'Al Majaz Waterfront', Corniche: 'Abu Dhabi Corniche', 'Sheikh Zayed Mosque': 'Sheikh Zayed Grand Mosque' },
    rails: ['Tram', 'Metro', 'Etihad Rail', 'DXB'],
  },
  us: {
    id: 'us', code: 'US', vip: true, color: '#2D3F7A', wiki: 'en',
    name: { uz: 'AQSh', ru: 'США', en: 'USA' },
    cities: ['Las Vegas', 'Los Angeles', 'New York'],
    cityAlias: ['Las Vegas', 'Los Angeles', 'New York'],
    groups: [
      ['Fremont Street', 'Bellagio'],
      ['The Strip', 'Sphere'],
      ['Santa Monica Pier', 'Griffith Observatory'],
      ['Hollywood Sign', 'Beverly Hills'],
      ['Brooklyn Bridge', 'Central Park'],
      ['Times Square', 'Empire State'],
    ],
    alias: { Bellagio: 'Fountains of Bellagio', 'The Strip': 'Las Vegas Strip', Sphere: 'Sphere (venue)', 'Empire State': 'Empire State Building' },
    rails: ['Greyhound', 'Subway', 'Amtrak', 'JFK'],
  },
  gb: {
    id: 'gb', code: 'GB', vip: true, color: '#23406B', wiki: 'en',
    name: { uz: 'Britaniya', ru: 'Великобритания', en: 'United Kingdom' },
    cities: ['Liverpool', 'Edinburgh', 'London'],
    cityAlias: ['Liverpool', 'Edinburgh', 'London'],
    groups: [
      ['Albert Dock', 'Cavern Club'],
      ['Anfield', 'Liver Building'],
      ['Royal Mile', 'Calton Hill'],
      ['Holyrood Palace', 'Edinburgh Castle'],
      ['Camden Market', 'Tower Bridge'],
      ['Big Ben', 'Buckingham Palace'],
    ],
    alias: { 'Liver Building': 'Royal Liver Building', 'Holyrood Palace': 'Holyrood Palace' },
    rails: ['Bus', 'Underground', 'Eurostar', 'Heathrow'],
  },
  fr: {
    id: 'fr', code: 'FR', vip: true, color: '#2B4C8C', wiki: 'en',
    name: { uz: 'Fransiya', ru: 'Франция', en: 'France' },
    cities: ['Nice', 'Lyon', 'Paris'],
    cityAlias: ['Nice', 'Lyon', 'Paris'],
    groups: [
      ['Promenade des Anglais', 'Castle Hill'],
      ['Cours Saleya', 'Vieux Nice'],
      ['Vieux Lyon', 'Fourvière'],
      ['Place Bellecour', 'Tête d’Or'],
      ['Montmartre', 'Louvre'],
      ['Champs-Élysées', 'Tour Eiffel'],
    ],
    alias: { 'Castle Hill': 'Colline du Château', 'Fourvière': 'Basilica of Notre-Dame de Fourvière', 'Tête d’Or': 'Parc de la Tête d\'Or', 'Tour Eiffel': 'Eiffel Tower', Louvre: 'Louvre' },
    rails: ['Bus', 'Métro', 'TGV', 'CDG'],
  },
  it: {
    id: 'it', code: 'IT', vip: true, color: '#2E6B3A', wiki: 'en',
    name: { uz: 'Italiya', ru: 'Италия', en: 'Italy' },
    cities: ['Venezia', 'Firenze', 'Roma'],
    cityAlias: ['Venice', 'Florence', 'Rome'],
    groups: [
      ['Ponte di Rialto', 'Canal Grande'],
      ['San Marco', 'Palazzo Ducale'],
      ['Ponte Vecchio', 'Uffizi'],
      ['Duomo', 'Piazzale Michelangelo'],
      ['Fontana di Trevi', 'Piazza di Spagna'],
      ['Pantheon', 'Colosseo'],
    ],
    alias: { 'Ponte di Rialto': 'Rialto Bridge', 'Canal Grande': 'Grand Canal (Venice)', 'San Marco': "St Mark's Basilica", 'Palazzo Ducale': "Doge's Palace", Duomo: 'Florence Cathedral', 'Fontana di Trevi': 'Trevi Fountain', 'Piazza di Spagna': 'Spanish Steps', Pantheon: 'Pantheon, Rome', Colosseo: 'Colosseum' },
    rails: ['Vaporetto', 'Metro', 'Frecciarossa', 'Fiumicino'],
  },
  jp: {
    id: 'jp', code: 'JP', vip: true, color: '#8C2440', wiki: 'en',
    name: { uz: 'Yaponiya', ru: 'Япония', en: 'Japan' },
    cities: ['Osaka', 'Kyoto', 'Tokyo'],
    cityAlias: ['Osaka', 'Kyoto', 'Tokyo'],
    groups: [
      ['Dotonbori', 'Osaka Castle'],
      ['Umeda Sky', 'Universal Studios'],
      ['Fushimi Inari', 'Arashiyama'],
      ['Kiyomizu-dera', 'Kinkaku-ji'],
      ['Senso-ji', 'Shibuya Crossing'],
      ['Tokyo Tower', 'Skytree'],
    ],
    alias: { 'Umeda Sky': 'Umeda Sky Building', 'Universal Studios': 'Universal Studios Japan', 'Fushimi Inari': 'Fushimi Inari-taisha', Skytree: 'Tokyo Skytree' },
    rails: ['Bus', 'Metro', 'Shinkansen', 'Narita'],
  },
  kr: {
    id: 'kr', code: 'KR', vip: true, color: '#1F5C8C', wiki: 'en',
    name: { uz: 'Koreya', ru: 'Корея', en: 'Korea' },
    cities: ['Jeju', 'Busan', 'Seoul'],
    cityAlias: ['Jeju', 'Busan', 'Seoul'],
    groups: [
      ['Hallasan', 'Seongsan Ilchulbong'],
      ['Manjanggul', 'Hyeopjae Beach'],
      ['Gamcheon Village', 'Jagalchi Market'],
      ['Haeundae', 'Gwangan Bridge'],
      ['Myeongdong', 'Bukchon Hanok'],
      ['Gyeongbokgung', 'Lotte World Tower'],
    ],
    alias: { 'Gamcheon Village': 'Gamcheon Culture Village', Haeundae: 'Haeundae Beach', 'Bukchon Hanok': 'Bukchon Hanok Village', Manjanggul: 'Manjanggul' },
    rails: ['Bus', 'Subway', 'KTX', 'Incheon'],
  },
  world: {
    id: 'world', code: 'W', vip: true, color: '#4A3A75', wiki: 'en',
    name: { uz: 'Dunyo poytaxtlari', ru: 'Столицы мира', en: 'World capitals' },
    cities: ['Dubai', 'Paris', 'New York'],
    cityAlias: ['Dubai', 'Paris', 'New York'],
    groups: [
      ['Dubai Mall', 'Palm Jumeirah'],
      ['Burj Al Arab', 'Burj Khalifa'],
      ['Montmartre', 'Louvre'],
      ['Champs-Élysées', 'Eiffel Tower'],
      ['Times Square', 'Central Park'],
      ['Wall Street', '5th Avenue'],
    ],
    alias: { '5th Avenue': 'Fifth Avenue' },
    rails: ['Port', 'Metro', 'Eurostar', 'JFK'],
  },
};

// Rasm qidiruvi uchun so'rov matni
export function imageQuery(mapId, idx) {
  const m = MAPS[mapId];
  const c = BOARD[idx];
  if (!m || !c || c.kind !== 'prop') return null;
  const name = m.groups[c.g][c.i];
  const city = m.cityAlias[Math.floor(c.g / 2)];
  return { wiki: m.wiki || 'en', q: `${m.alias?.[name] || name} ${city}` };
}

export function cellName(mapId, idx) {
  const m = MAPS[mapId] || MAPS.uz;
  const c = BOARD[idx];
  if (c.kind === 'prop') return m.groups[c.g][c.i];
  if (c.kind === 'rail') return m.rails[c.i];
  return null;
}

// Klientga yuboriladigan ixcham xarita tavsifi
export function publicMaps() {
  return Object.values(MAPS).map((m) => ({
    id: m.id, code: m.code, vip: m.vip, color: m.color, name: m.name,
    cities: m.cities, groups: m.groups, rails: m.rails,
  }));
}
