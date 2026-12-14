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

export const MAPS = {
  uz: {
    id: 'uz', code: 'UZ', vip: false, color: '#1E6B4F',
    name: { uz: "O'zbekiston", ru: 'Узбекистан', en: 'Uzbekistan' },
    cities: ['Buxoro', 'Samarqand', 'Toshkent'],
    groups: [
      ['Labi Hovuz', "Ark qal'asi"],
      ['Poi Kalon', 'Sitorai Mohi Xosa'],
      ['Siyob bozori', 'Shohi Zinda'],
      ['Bibixonim', 'Registon'],
      ['Chorsu', 'Amir Temur xiyoboni'],
      ['Magic City', 'Tashkent City'],
    ],
    rails: ['Vokzal', 'Metro', 'Afrosiyob', 'Aeroport'],
  },
  ru: {
    id: 'ru', code: 'RU', vip: false, color: '#7A2A31',
    name: { uz: 'Rossiya', ru: 'Россия', en: 'Russia' },
    cities: ['Казань', 'Санкт-Петербург', 'Москва'],
    groups: [
      ['Улица Баумана', 'Озеро Кабан'],
      ['Кул-Шариф', 'Казанский Кремль'],
      ['Невский проспект', 'Петропавловка'],
      ['Эрмитаж', 'Исаакиевский собор'],
      ['Арбат', 'ГУМ'],
      ['Красная площадь', 'Москва-Сити'],
    ],
    rails: ['Вокзал', 'Метро', 'Сапсан', 'Аэропорт'],
  },
  kz: {
    id: 'kz', code: 'KZ', vip: false, color: '#1F6C8C',
    name: { uz: "Qozog'iston", ru: 'Казахстан', en: 'Kazakhstan' },
    cities: ['Shymkent', 'Almaty', 'Astana'],
    groups: [
      ['Ordabasy', 'Shymkent Arbat'],
      ['Dendropark', 'Kazygurt'],
      ['Zhibek Zholy', 'Zelyony Bazar'],
      ['Medeu', 'Kok-Tobe'],
      ['Khan Shatyr', 'Mangilik El'],
      ['Baiterek', 'Ak Orda'],
    ],
    rails: ['Vokzal', 'Metro', 'Talgo', 'Aeroport'],
  },
  tr: {
    id: 'tr', code: 'TR', vip: false, color: '#8C2C2C',
    name: { uz: 'Turkiya', ru: 'Турция', en: 'Türkiye' },
    cities: ['İzmir', 'Antalya', 'İstanbul'],
    groups: [
      ['Kemeraltı', 'Saat Kulesi'],
      ['Kordon', 'Alsancak'],
      ['Kaleiçi', 'Konyaaltı'],
      ['Düden Şelalesi', 'Lara Plajı'],
      ['Kapalıçarşı', 'Galata Kulesi'],
      ['Ayasofya', 'Boğaziçi'],
    ],
    rails: ['Gar', 'Metro', 'Vapur', 'Havalimanı'],
  },
  world: {
    id: 'world', code: 'W', vip: true, color: '#4A3A75',
    name: { uz: 'Dunyo poytaxtlari', ru: 'Столицы мира', en: 'World capitals' },
    cities: ['Dubai', 'Paris', 'New York'],
    groups: [
      ['Dubai Mall', 'Palm Jumeirah'],
      ['Burj Al Arab', 'Burj Khalifa'],
      ['Montmartre', 'Louvre'],
      ['Champs-Élysées', 'Eiffel Tower'],
      ['Times Square', 'Central Park'],
      ['Wall Street', '5th Avenue'],
    ],
    rails: ['Port', 'Metro', 'Eurostar', 'JFK'],
  },
};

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
