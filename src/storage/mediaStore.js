import {
  DEFAULT_INSTAGRAM_REELS,
  DEFAULT_PORTFOLIO_WORKS,
} from '../data/studioData.js';

const META_KEY = 'brocode_studio_meta_v2';

export class StudioMediaStore {
  constructor() {
    this.works = structuredClone(DEFAULT_PORTFOLIO_WORKS);
    this.reels = structuredClone(DEFAULT_INSTAGRAM_REELS);
  }

  async load() {
    // 1. Optional published JSON override from public/studio-media.json
    try {
      const resp = await fetch('/studio-media.json', { cache: 'no-store' });
      if (resp.ok) {
        const json = await resp.json();
        if (Array.isArray(json.works) && json.works.length) this.works = json.works;
        if (Array.isArray(json.reels) && json.reels.length) this.reels = json.reels;
      }
    } catch {
      // No published JSON override yet; defaults apply
    }

    // 2. Local admin draft overrides (when testing/editing from /admin)
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.works)) this.works = parsed.works;
        if (Array.isArray(parsed.reels)) this.reels = parsed.reels;
      }
    } catch {
      // Ignore malformed storage
    }

    return { works: this.works, reels: this.reels };
  }

  save() {
    localStorage.setItem(
      META_KEY,
      JSON.stringify({ works: this.works, reels: this.reels })
    );
  }

  addWork() {
    const id = `work-${Date.now()}`;
    this.works.unshift({
      id,
      title: 'New Custom Tattoo',
      category: 'Custom Ink',
      placement: 'Forearm',
      description: 'Custom tattoo piece crafted at BroCode Kamothe.',
      imageUrl: '/media/tattoo-spine-phoenix.jpg',
      cropPosition: 'center center',
    });
    this.save();
    return id;
  }

  deleteWork(id) {
    this.works = this.works.filter((w) => w.id !== id);
    this.save();
  }

  addReel() {
    const id = `ig-${Date.now()}`;
    this.reels.unshift({
      id,
      title: 'New Studio Reel',
      tag: 'Studio Session',
      caption: 'Fresh ink session from @brocode.tattoos in Kamothe, Panvel.',
      url: 'https://www.instagram.com/brocode.tattoos/reels/',
      videoUrl: '',
      posterUrl: '/media/tattoo-spartan-lion.jpg',
    });
    this.save();
    return id;
  }

  deleteReel(id) {
    this.reels = this.reels.filter((r) => r.id !== id);
    this.save();
  }

  resetAll() {
    localStorage.removeItem(META_KEY);
    this.works = structuredClone(DEFAULT_PORTFOLIO_WORKS);
    this.reels = structuredClone(DEFAULT_INSTAGRAM_REELS);
  }

  exportJSON() {
    return JSON.stringify({ works: this.works, reels: this.reels }, null, 2);
  }
}
