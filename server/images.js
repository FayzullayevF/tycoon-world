// Joylarning fotosuratlari: Wikipedia'dan avtomatik topiladi va keshlanadi.
// /api/img?m=uz&c=15&s=l  ->  302 redirect rasmga (yoki 404, klient zaxira ko'rinishni chizadi)
import { imageQuery } from './maps.js';

const UA = 'TycoonWorldGame/1.0 (Telegram mini app; https://github.com/FayzullayevF/tycoon-world)';
const SIZES = { s: 200, l: 800 };

export class ImageService {
  constructor(store) {
    this.store = store;
    this.mem = new Map();      // key -> { url|null, at }
    this.pending = new Map();  // key -> Promise
  }

  async resolve(mapId, idx) {
    const key = `${mapId}:${idx}`;
    const hit = this.mem.get(key);
    // topilmagan rasmni 6 soatda bir qayta qidiramiz
    if (hit && (hit.url || Date.now() - hit.at < 6 * 3600_000)) return hit.url;
    if (this.pending.has(key)) return this.pending.get(key);
    const p = (async () => {
      let url = null;
      try {
        const saved = await this.store.getImage?.(key);
        if (saved) url = saved;
        else {
          url = await this.search(mapId, idx);
          if (url) await this.store.setImage?.(key, url);
        }
      } catch (e) {
        console.error('[img]', key, e.message);
      }
      this.mem.set(key, { url, at: Date.now() });
      this.pending.delete(key);
      return url;
    })();
    this.pending.set(key, p);
    return p;
  }

  async search(mapId, idx) {
    const q = imageQuery(mapId, idx);
    if (!q) return null;
    const api = `https://${q.wiki}.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=4`
      + `&gsrsearch=${encodeURIComponent(q.q)}&prop=pageimages&piprop=thumbnail&pithumbsize=${SIZES.l}`;
    const res = await fetch(api, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const j = await res.json();
    const pages = Object.values(j?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
    const page = pages.find((p) => p.thumbnail?.source && !/\.svg/i.test(p.thumbnail.source));
    return page ? page.thumbnail.source : null;
  }

  // Wikimedia thumb URL'larida o'lcham "/800px-" ko'rinishida bo'ladi — kichigiga almashtiramiz
  static sized(url, s) {
    const px = SIZES[s] || SIZES.l;
    return url.replace(/\/(\d+)px-/, `/${px}px-`);
  }

  async handle(req, res, url) {
    const m = url.searchParams.get('m');
    const c = Number(url.searchParams.get('c'));
    const s = url.searchParams.get('s') === 's' ? 's' : 'l';
    if (!m || !Number.isInteger(c) || c < 0 || c > 23) { res.writeHead(400); return res.end(); }
    const found = await this.resolve(m, c);
    if (!found) { res.writeHead(404, { 'cache-control': 'public, max-age=3600' }); return res.end(); }
    res.writeHead(302, { location: ImageService.sized(found, s), 'cache-control': 'public, max-age=86400' });
    res.end();
  }
}
