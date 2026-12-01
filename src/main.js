import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ARTISTRY_PILLARS,
  extractInstagramEmbedUrl,
  GOOGLE_REVIEWS,
} from './data/studioData.js';
import { StudioMediaStore } from './storage/mediaStore.js';
import { SceneManager } from './three/SceneManager.js';
import { mountAdminPortal } from './admin/adminView.js';

gsap.registerPlugin(ScrollTrigger);

function escapeHTML(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const mediaStore = new StudioMediaStore();
const isAdminRoute =
  window.location.pathname.replace(/\/+$/, '') === '/admin' ||
  window.location.hash === '#/admin';

async function boot() {
  await mediaStore.load();

  if (isAdminRoute) {
    document.getElementById('public-site').hidden = true;
    document.getElementById('webgl-stage').style.display = 'none';
    mountAdminPortal(document.getElementById('admin-portal'), mediaStore);
    return;
  }

  bootPublicSite();
}

function bootPublicSite() {
  const canvas = document.getElementById('webgl-stage');
  const sceneManager = new SceneManager(canvas);
  sceneManager.bindInteractiveDrag(document.getElementById('hero-drag-zone'));
  sceneManager.setupScrollChoreography();

  mountArtistry();
  renderPortfolio();
  renderReelsCarousel();
  mountReviews();
  setupAnimations();
  bindLightbox();
  bindBookingForm();
}

function mountArtistry() {
  const list = document.getElementById('artistry-list');
  list.innerHTML = ARTISTRY_PILLARS.map(
    (item) => `
    <article class="artistry-item">
      <span class="artistry-num">${escapeHTML(item.number)}</span>
      <div>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description)}</p>
      </div>
    </article>
  `
  ).join('');
}

function renderPortfolio() {
  const grid = document.getElementById('portfolio-grid');
  grid.innerHTML = mediaStore.works
    .map(
      (work) => `
    <article class="work-card" data-work-id="${escapeHTML(work.id)}" tabindex="0" role="button">
      <div class="work-media">
        <img
          src="${escapeHTML(work.imageUrl)}"
          alt="${escapeHTML(work.title)}"
          style="object-position: ${escapeHTML(work.cropPosition || 'center center')};"
          loading="lazy"
        />
      </div>
      <div class="work-meta-top">
        <h3>${escapeHTML(work.title)}</h3>
        <span class="work-cat">${escapeHTML(work.category)}</span>
      </div>
      <p class="work-desc">${escapeHTML(work.description)}</p>
    </article>
  `
    )
    .join('');
}

function renderReelsCarousel() {
  const track = document.getElementById('reels-track');
  const dotsEl = document.getElementById('reels-dots');
  const carousel = document.getElementById('reels-carousel');
  const counterEl = document.getElementById('carousel-counter');
  const reels = mediaStore.reels;

  track.innerHTML = reels
    .map((reel, idx) => {
      const hasMp4 = Boolean(reel.videoUrl);
      const poster = reel.posterUrl || '/media/brocode-logo.jpg';

      return `
      <article class="reel-slide" data-reel-idx="${idx}" data-reel-id="${escapeHTML(reel.id)}">
        <img class="reel-poster" src="${escapeHTML(poster)}" alt="${escapeHTML(reel.title)}" loading="lazy" />
        ${
          hasMp4
            ? `<video class="reel-video" src="${escapeHTML(reel.videoUrl)}" poster="${escapeHTML(poster)}" playsinline controls loop hidden></video>`
            : ''
        }
        <div class="reel-scrim">
          <div class="reel-top">
            <span class="reel-tag">${escapeHTML(reel.tag)}</span>
            <span>0${idx + 1}</span>
          </div>
          <button class="reel-play-btn" type="button" data-play-reel="${escapeHTML(reel.id)}" aria-label="Play ${escapeHTML(reel.title)}">
            ▶
          </button>
          <div class="reel-bottom">
            <h3>${escapeHTML(reel.title)}</h3>
            <p>${escapeHTML(reel.caption)}</p>
            <a href="${escapeHTML(reel.url)}" target="_blank" rel="noopener noreferrer" class="reel-ext-link">
              Open on Instagram ↗
            </a>
          </div>
        </div>
      </article>
    `;
    })
    .join('');

  dotsEl.innerHTML = reels
    .map(
      (_, idx) =>
        `<button type="button" class="reel-dot ${idx === 0 ? 'is-active' : ''}" data-slide-dot="${idx}" aria-label="Go to reel ${idx + 1}"></button>`
    )
    .join('');

  let activeIdx = 0;

  const updateIndicator = (idx) => {
    activeIdx = Math.max(0, Math.min(reels.length - 1, idx));
    const totalStr = String(reels.length).padStart(2, '0');
    const curStr = String(activeIdx + 1).padStart(2, '0');
    counterEl.textContent = `${curStr} / ${totalStr}`;
    dotsEl.querySelectorAll('.reel-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === activeIdx);
    });
  };

  const scrollToSlide = (idx) => {
    const clamped = Math.max(0, Math.min(reels.length - 1, idx));
    const slide = track.children[clamped];
    if (!slide) return;
    carousel.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' });
    updateIndicator(clamped);
  };

  document.getElementById('reel-prev-btn').addEventListener('click', () => {
    scrollToSlide(activeIdx - 1);
  });

  document.getElementById('reel-next-btn').addEventListener('click', () => {
    scrollToSlide(activeIdx + 1);
  });

  dotsEl.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-slide-dot]');
    if (dot) scrollToSlide(Number(dot.dataset.slideDot));
  });

  carousel.addEventListener('scroll', () => {
    const slideStep = 310;
    const approx = Math.round(carousel.scrollLeft / slideStep);
    if (approx !== activeIdx) updateIndicator(approx);
  });

  const stopSlidePlayback = (slideEl) => {
    if (!slideEl) return;
    slideEl.classList.remove('is-playing');
    const vid = slideEl.querySelector('.reel-video');
    if (vid) {
      vid.pause();
      vid.hidden = true;
    }
    slideEl.querySelector('.reel-embed-frame')?.remove();
    slideEl.querySelector('.reel-stop-btn')?.remove();
  };

  // Play Cloudinary MP4 or official Instagram Embed right inside the carousel card
  track.addEventListener('click', (e) => {
    const stopBtn = e.target.closest('.reel-stop-btn');
    if (stopBtn) {
      stopSlidePlayback(stopBtn.closest('.reel-slide'));
      return;
    }

    const playBtn = e.target.closest('[data-play-reel]');
    if (!playBtn) return;

    const slideEl = playBtn.closest('.reel-slide');
    const reel = reels.find((r) => r.id === playBtn.dataset.playReel);
    if (!slideEl || !reel) return;

    // Pause any other playing slide
    track.querySelectorAll('.reel-slide.is-playing').forEach((other) => {
      if (other !== slideEl) stopSlidePlayback(other);
    });

    slideEl.classList.add('is-playing');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'reel-stop-btn';
    closeBtn.textContent = 'Close';
    slideEl.appendChild(closeBtn);

    const videoEl = slideEl.querySelector('.reel-video');
    if (reel.videoUrl && videoEl) {
      videoEl.hidden = false;
      videoEl.play().catch(() => {});
      return;
    }

    const embedUrl = extractInstagramEmbedUrl(reel.url);
    if (embedUrl) {
      const iframe = document.createElement('iframe');
      iframe.className = 'reel-embed-frame';
      iframe.src = embedUrl;
      iframe.title = reel.title;
      iframe.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
      iframe.setAttribute('allowfullscreen', 'true');
      slideEl.appendChild(iframe);
    }
  });
}

function mountReviews() {
  const track = document.getElementById('reviews-track');
  const doubled = [...GOOGLE_REVIEWS, ...GOOGLE_REVIEWS];
  track.innerHTML = doubled
    .map(
      (rev) => `
    <article class="review-card">
      <p class="review-quote">“${escapeHTML(rev.text)}”</p>
      <div class="review-footer">
        <div>
          <strong>${escapeHTML(rev.reviewer)}</strong>
          <small>${escapeHTML(rev.service)} · ${escapeHTML(rev.timeAgo)}</small>
        </div>
        <span class="review-stars" aria-label="5 stars">${'★'.repeat(rev.rating)}</span>
      </div>
    </article>
  `
    )
    .join('');
}

function setupAnimations() {
  gsap.from('.hero-title .line-inner', {
    yPercent: 105,
    duration: 1.0,
    stagger: 0.12,
    ease: 'power4.out',
    delay: 0.08,
  });

  gsap.from('.reveal-up', {
    y: 22,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out',
    delay: 0.3,
  });

  gsap.from('.artistry-item', {
    y: 24,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#artistry-list',
      start: 'top 84%',
      once: true,
    },
  });

  const track = document.getElementById('reviews-track');
  const marquee = gsap.to(track, {
    xPercent: -50,
    duration: 44,
    ease: 'none',
    repeat: -1,
  });
  track.addEventListener('mouseenter', () => marquee.pause());
  track.addEventListener('mouseleave', () => marquee.resume());
}

function bindLightbox() {
  const modal = document.getElementById('artwork-modal');
  const grid = document.getElementById('portfolio-grid');

  const openModal = (work) => {
    document.getElementById('modal-art-cat').textContent = work.category;
    document.getElementById('modal-art-title').textContent = work.title;
    document.getElementById('modal-art-desc').textContent = work.description;
    document.getElementById('modal-art-place').textContent = work.placement;
    const img = document.getElementById('modal-art-img');
    img.src = work.imageUrl;
    img.alt = work.title;
    modal.hidden = false;
  };

  const closeModal = () => {
    modal.hidden = true;
  };

  const handleActivate = (e) => {
    const card = e.target.closest('.work-card');
    if (!card) return;
    const work = mediaStore.works.find((w) => w.id === card.dataset.workId);
    if (work) openModal(work);
  };

  grid.addEventListener('click', handleActivate);
  grid.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleActivate(e);
    }
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

function bindBookingForm() {
  const form = document.getElementById('booking-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('booking-submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || 'Friend').trim();
    const service = String(data.get('service') || 'Custom Tattoo').trim();
    const accessKey = (
      import.meta.env.VITE_WEB3FORMS_KEY || '8a7dbaa0-d65e-40c3-b707-f29d4e8cb46a'
    ).trim();

    data.append('access_key', accessKey);
    data.append('subject', `New Consultation Request — ${name} (${service})`);
    data.append('from_name', 'BroCode Tattoos Website');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.textContent = 'Sending your consultation request...';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: data,
      });
      const result = await response.json();

      if (result.success) {
        statusEl.textContent = `Request received, ${name}! Rutik will reach out shortly—or call 072083 39425 anytime.`;
        form.reset();
      } else {
        statusEl.textContent =
          result.message || 'Could not send request. Please call 072083 39425 or DM @brocode.tattoos.';
      }
    } catch {
      statusEl.textContent =
        'Network error while sending. Please call 072083 39425 or DM @brocode.tattoos directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Request';
    }
  });
}

boot();
