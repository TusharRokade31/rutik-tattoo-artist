export const STUDIO_INFO = {
  name: 'BroCode Tattoo Studio & Academy',
  shortName: 'BroCode',
  since: 'Since 2020',
  artistName: 'Rutik',
  logoUrl: '/media/brocode-logo.jpg',
  tagline: 'Custom Tattoos & Mentorship in Kamothe, Panvel',
  address:
    'Shop No 05, Jeevan Jyot Hospital, Ashthavinayak Tower, Sector 21, Kamothe, Panvel, Maharashtra 410209',
  shortLocation: 'Sector 21, Kamothe, Panvel',
  phoneDisplay: '072083 39425',
  phoneHref: 'tel:+917208339425',
  whatsappHref: 'https://wa.me/917208339425',
  rating: '5.0',
  reviewCount: '240+',
  hours: 'Tuesday – Sunday · 11:00 AM – 9:30 PM',
  instagramHandle: '@brocode.tattoos',
  instagramUrl: 'https://www.instagram.com/brocode.tattoos/?hl=en',
  instagramReelsUrl: 'https://www.instagram.com/brocode.tattoos/reels/',
  googleProfileUrl: 'https://share.google/dkBCG7Cq4tv5EYWI6',
};

export const ARTISTRY_PILLARS = [
  {
    number: '01',
    title: 'Original Custom Artwork',
    description:
      'Every piece begins as a custom composition shaped around your anatomy and movement—never copied straight off a template.',
  },
  {
    number: '02',
    title: 'Realism, Blackwork & Fine-Line',
    description:
      'From detailed monochrome half-sleeves and pet portraits to crisp botanical bands and spine work designed to heal cleanly.',
  },
  {
    number: '03',
    title: 'Calm, Sterile Studio Care',
    description:
      'Single-use sterile cartridges unsealed in front of you inside a welcoming studio space in Sector 21, Kamothe.',
  },
  {
    number: '04',
    title: 'BroCode Tattoo Academy',
    description:
      'Hands-on mentorship with Rutik covering composition, skin depth control, hygiene standards, and studio discipline.',
  },
];

export const DEFAULT_PORTFOLIO_WORKS = [
  {
    id: 'work-spine-phoenix',
    title: 'Celestial Spine Phoenix',
    category: 'Fine-Line & Dotwork',
    placement: 'Full Spine',
    description:
      'Delicate fine-line phoenix rising smoothly along the spine with sun, crescent moon, and starburst dotwork.',
    imageUrl: '/media/tattoo-spine-phoenix.jpg',
    cropPosition: 'center 42%',
  },
  {
    id: 'work-spartan-lion',
    title: 'Warrior & Lion Half-Sleeve',
    category: 'Black & Grey Realism',
    placement: 'Outer Upper Arm',
    description:
      'High-contrast black and grey warrior helmet fused with lion anatomy and sweeping feathered wings.',
    imageUrl: '/media/tattoo-spartan-lion.jpg',
    cropPosition: 'center 35%',
  },
  {
    id: 'work-jerry',
    title: 'Jerry — Pet Portrait & Script',
    category: 'Fine-Line Portrait',
    placement: 'Inner Forearm',
    description:
      'Expressive fine-line pet portrait paired with bespoke flowing cursive lettering.',
    imageUrl: '/media/tattoo-jerry.jpg',
    cropPosition: 'center 52%',
  },
  {
    id: 'work-cat-moon',
    title: 'Crescent Moon & Cat',
    category: 'Micro-Realism & Stipple',
    placement: 'Inner Upper Arm',
    description:
      'Fine stipple-shaded crescent moon framed with four-point stars and delicate feline fur detail.',
    imageUrl: '/media/tattoo-cat-moon.jpg',
    cropPosition: 'center 55%',
  },
  {
    id: 'work-floral-band',
    title: 'Botanical Floral Armband',
    category: 'Fine-Line Botanical',
    placement: 'Upper Arm Wrap',
    description:
      'Softly shaded floral vine wrapping seamlessly around the arm with crisp hairline petals.',
    imageUrl: '/media/tattoo-floral-band.jpg',
    cropPosition: 'center 62%',
  },
  {
    id: 'work-mountains',
    title: 'Alpine Ridge Silhouette',
    category: 'Minimalist & Whip-Shading',
    placement: 'Outer Arm',
    description:
      'Clean mountain ridge contour accented with subtle stipple shading for depth.',
    imageUrl: '/media/tattoo-mountains.jpg',
    cropPosition: 'center 55%',
  },
  {
    id: 'work-wrist-star',
    title: 'North Star & Initial',
    category: 'Micro Fine-Line',
    placement: 'Inner Wrist',
    description:
      'Crisp micro-starburst, serif initial, and delicate twin hearts placed cleanly on the wrist.',
    imageUrl: '/media/tattoo-wrist-star.jpg',
    cropPosition: 'center 55%',
  },
];

export function extractInstagramEmbedUrl(rawUrl = '') {
  const match = rawUrl.match(
    /instagram\.com\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i
  );
  if (!match) return '';
  const type = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase();
  return `https://www.instagram.com/${type}/${match[2]}/embed/`;
}

export const DEFAULT_INSTAGRAM_REELS = [
  {
    id: 'ig-1',
    title: 'Celestial Spine Artistry',
    tag: 'Fine-Line Reel',
    caption: 'Precision spine alignment and delicate dotwork session at BroCode Kamothe.',
    url: 'https://www.instagram.com/p/DQJmwMWEd71/?bqrl=b3QyNzBmc28yZ3R1',
    videoUrl: '',
    posterUrl: '/media/tattoo-spine-phoenix.jpg',
  },
  {
    id: 'ig-2',
    title: 'Warrior Half-Sleeve Process',
    tag: 'Black & Grey',
    caption: 'Layering deep black and grey contrast across the upper arm.',
    url: 'https://www.instagram.com/reel/Df19R44R0i7/?evlk=d2ZzazhhOGF2dHpt',
    videoUrl: '',
    posterUrl: '/media/tattoo-spartan-lion.jpg',
  },
  {
    id: 'ig-3',
    title: 'Custom Pet Portrait Session',
    tag: 'Portrait Ink',
    caption: 'Capturing character and expression in crisp single-needle lines.',
    url: 'https://www.instagram.com/reel/DfvxR5IIATn/?dmpr=NGRmNW9wdXM0dHJz',
    videoUrl: '',
    posterUrl: '/media/tattoo-jerry.jpg',
  },
  {
    id: 'ig-4',
    title: 'Crescent Moon Micro-Detail',
    tag: 'Micro-Realism',
    caption: 'Soft stippling and starburst accents in one calm studio sitting.',
    url: 'https://www.instagram.com/reel/DfjIm9TMEL4/?jplx=cmxkZG1wb2dnNGdl',
    videoUrl: '',
    posterUrl: '/media/tattoo-cat-moon.jpg',
  },
  {
    id: 'ig-5',
    title: 'Botanical Armband Wrap',
    tag: 'Floral Linework',
    caption: 'Seamless anatomical wrap around the arm with delicate leaf shading.',
    url: 'https://www.instagram.com/reel/De4I_KAMj-_/?gwpx=MTdjY2xzZDQ5NGFh',
    videoUrl: '',
    posterUrl: '/media/tattoo-floral-band.jpg',
  },
  {
    id: 'ig-6',
    title: 'Minimal Mountain Peak',
    tag: 'Minimalist',
    caption: 'Clean ridgeline silhouette etched with light whip-shading.',
    url: 'https://www.instagram.com/reel/Ddrb6qCRSF5/?gwpx=eTM0NW5ydHlmbDJh',
    videoUrl: '',
    posterUrl: '/media/tattoo-mountains.jpg',
  },
  {
    id: 'ig-7',
    title: 'Wrist Star & Script',
    tag: 'Fine-Line',
    caption: 'Precision micro work designed for crisp healed clarity.',
    url: 'https://www.instagram.com/reel/DX6--VZs2tE/?bqrl=MWo2cDBlb2xmY2J1aw==',
    videoUrl: '',
    posterUrl: '/media/tattoo-wrist-star.jpg',
  },
];

export const GOOGLE_REVIEWS = [
  {
    reviewer: 'Aarav Deshmukh',
    meta: 'Local Guide · Kamothe',
    rating: 5,
    timeAgo: '2 weeks ago',
    service: 'Custom Forearm Tattoo',
    text: 'Rutik did an incredible job on my custom piece. He refined the sketch patiently before starting, kept everything spotless and hygienic, and the shading healed sharper than I hoped.',
  },
  {
    reviewer: 'Sneha Kulkarni',
    meta: 'Verified Client',
    rating: 5,
    timeAgo: '1 month ago',
    service: 'Fine-Line & Script',
    text: 'Such a calm, cozy atmosphere. I was nervous before getting inked, and Rutik immediately put me at ease. The linework is super neat and exactly what I envisioned.',
  },
  {
    reviewer: 'Rohan Patil',
    meta: 'Local Guide · Panvel',
    rating: 5,
    timeAgo: '1 month ago',
    service: 'Black & Grey Half-Sleeve',
    text: 'Visited BroCode in Sector 21 Kamothe for a detailed arm piece. Zero blowouts, super clean studio setup, and authentic craftsmanship worth every rupee.',
  },
  {
    reviewer: 'Pranav Sawant',
    meta: 'Academy Graduate',
    rating: 5,
    timeAgo: '2 months ago',
    service: 'Tattoo Academy',
    text: 'Joined BroCode Academy to learn tattooing seriously. They focus on genuine artistry, hygiene standards, and clean shading control rather than rushing students.',
  },
  {
    reviewer: 'Meera Joshi',
    meta: 'Verified Client',
    rating: 5,
    timeAgo: '3 months ago',
    service: 'Spine Fine-Line',
    text: 'Attention to detail is next level. Every needle was unsealed right in front of me, and the fine-line spine symmetry looks effortless.',
  },
  {
    reviewer: 'Karan Shinde',
    meta: 'Local Guide',
    rating: 5,
    timeAgo: '3 months ago',
    service: 'Portrait Realism',
    text: 'Hands down my favorite tattoo studio in Panvel. Honest pricing, friendly energy, and extraordinary portrait realism. Already planning my next session.',
  },
];
