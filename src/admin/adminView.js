import {
  getCloudinaryConfig,
  saveCloudinaryConfig,
  uploadToCloudinary,
} from '../storage/cloudinaryClient.js';
import { authenticateAdmin, isAdminAuthenticated, logoutAdmin } from './auth.js';

function escapeHTML(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Renders the dedicated hidden /admin login gate and authenticated Cloudinary CMS.
 */
export function mountAdminPortal(rootEl, mediaStore) {
  rootEl.hidden = false;

  if (!isAdminAuthenticated()) {
    renderLogin(rootEl, mediaStore);
  } else {
    renderDashboard(rootEl, mediaStore);
  }
}

function renderLogin(rootEl, mediaStore) {
  rootEl.innerHTML = `
    <div class="admin-auth-shell">
      <div class="admin-auth-card">
        <div class="admin-brand-row">
          <img src="/media/brocode-logo.jpg" alt="BroCode Tattoos" class="admin-logo" />
          <div>
            <p class="eyebrow">Studio Portal</p>
            <h1>Admin Sign In</h1>
          </div>
        </div>
        <form id="admin-login-form" class="admin-login-form">
          <label>
            <span>Username</span>
            <input type="text" name="username" autocomplete="username" required />
          </label>
          <label>
            <span>Passcode</span>
            <input type="password" name="password" autocomplete="current-password" required />
          </label>
          <button type="submit" class="btn-primary">Unlock Studio Dashboard</button>
          <p id="admin-login-error" class="admin-error" role="alert"></p>
        </form>
        <a href="/" class="admin-back-link">← Return to Studio Website</a>
      </div>
    </div>
  `;

  document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const ok = await authenticateAdmin(form.get('username') || '', form.get('password') || '');
    if (ok) {
      renderDashboard(rootEl, mediaStore);
    } else {
      document.getElementById('admin-login-error').textContent =
        'Invalid credentials. Please verify your studio username and passcode.';
    }
  });
}

function renderDashboard(rootEl, mediaStore) {
  const cfg = getCloudinaryConfig();

  rootEl.innerHTML = `
    <div class="admin-shell">
      <header class="admin-topbar">
        <div class="admin-brand-row">
          <img src="/media/brocode-logo.jpg" alt="BroCode Tattoos" class="admin-logo" />
          <div>
            <p class="eyebrow">BroCode Tattoos · Admin</p>
            <h1>Portfolio &amp; Reels Manager</h1>
          </div>
        </div>
        <div class="admin-top-actions">
          <a href="/" class="btn-secondary btn-sm">View Live Site ↗</a>
          <button id="admin-download-json" type="button" class="btn-primary btn-sm">Download studio-media.json</button>
          <button id="admin-logout-btn" type="button" class="btn-subtle">Sign Out</button>
        </div>
      </header>

      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>Cloudinary Media Credentials (Free Tier)</h2>
            <p>Enter your Cloudinary Cloud Name and Unsigned Upload Preset to upload tattoo images and Reel videos directly.</p>
          </div>
          <span id="cloud-status-pill" class="cloud-pill ${cfg.cloudName && cfg.uploadPreset ? 'is-ready' : ''}">
            ${cfg.cloudName && cfg.uploadPreset ? `Connected: ${escapeHTML(cfg.cloudName)}` : 'Not Configured'}
          </span>
        </div>

        <form id="cloudinary-cfg-form" class="cloud-form-grid">
          <label>
            <span>Cloud Name</span>
            <input type="text" name="cloudName" value="${escapeHTML(cfg.cloudName)}" placeholder="e.g. dxyz123abc" required />
          </label>
          <label>
            <span>Unsigned Upload Preset</span>
            <input type="text" name="uploadPreset" value="${escapeHTML(cfg.uploadPreset)}" placeholder="e.g. brocode_unsigned" required />
          </label>
          <label>
            <span>Folder</span>
            <input type="text" name="folder" value="${escapeHTML(cfg.folder)}" placeholder="brocode-tattoos" />
          </label>
          <div class="cloud-save-col">
            <button type="submit" class="btn-secondary">Save Cloudinary Config</button>
          </div>
        </form>
        <p id="cloud-feedback" class="admin-status"></p>
      </section>

      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>Tattoo Portfolio (${mediaStore.works.length})</h2>
            <p>Upload real tattoo photos via Cloudinary or paste an image URL, then edit titles and placements.</p>
          </div>
          <button id="admin-add-work" type="button" class="btn-primary btn-sm">+ Add Tattoo Piece</button>
        </div>
        <div id="admin-works-list" class="admin-items-list"></div>
      </section>

      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>Instagram Reels Carousel (${mediaStore.reels.length})</h2>
            <p>Upload MP4/WebM videos directly to Cloudinary for instant playback, or paste Instagram Reel links.</p>
          </div>
          <div class="admin-top-actions">
            <button id="admin-add-reel" type="button" class="btn-primary btn-sm">+ Add Reel</button>
            <button id="admin-reset-all" type="button" class="btn-subtle">Reset Defaults</button>
          </div>
        </div>
        <div id="admin-reels-list" class="admin-items-list"></div>
      </section>
    </div>
  `;

  const paintLists = () => {
    const worksEl = document.getElementById('admin-works-list');
    worksEl.innerHTML = mediaStore.works
      .map(
        (w) => `
      <div class="cms-row" data-work-id="${escapeHTML(w.id)}">
        <div class="cms-thumb">
          <img src="${escapeHTML(w.imageUrl)}" alt="${escapeHTML(w.title)}" />
        </div>
        <div class="cms-fields">
          <div class="cms-two-col">
            <input type="text" data-wfield="title" value="${escapeHTML(w.title)}" placeholder="Title" />
            <input type="text" data-wfield="category" value="${escapeHTML(w.category)}" placeholder="Style" />
          </div>
          <div class="cms-two-col">
            <input type="text" data-wfield="placement" value="${escapeHTML(w.placement)}" placeholder="Placement" />
            <input type="url" data-wfield="imageUrl" value="${escapeHTML(w.imageUrl)}" placeholder="Image URL or Cloudinary URL" />
          </div>
          <textarea rows="2" data-wfield="description" placeholder="Description">${escapeHTML(w.description)}</textarea>
          <div class="cms-upload-bar">
            <label class="file-pill">
              Upload Photo to Cloudinary
              <input type="file" accept="image/*" data-upload-work="${escapeHTML(w.id)}" />
            </label>
            <span class="upload-progress" data-wprogress="${escapeHTML(w.id)}"></span>
            <button type="button" class="delete-btn" data-delete-work="${escapeHTML(w.id)}">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    const reelsEl = document.getElementById('admin-reels-list');
    reelsEl.innerHTML = mediaStore.reels
      .map(
        (r) => `
      <div class="cms-row" data-reel-id="${escapeHTML(r.id)}">
        <div class="cms-thumb">
          ${
            r.videoUrl
              ? `<video src="${escapeHTML(r.videoUrl)}" muted loop playsinline autoplay></video>`
              : `<img src="${escapeHTML(r.posterUrl || '/media/brocode-logo.jpg')}" alt="${escapeHTML(r.title)}" />`
          }
        </div>
        <div class="cms-fields">
          <div class="cms-two-col">
            <input type="text" data-rfield="title" value="${escapeHTML(r.title)}" placeholder="Reel Title" />
            <input type="text" data-rfield="tag" value="${escapeHTML(r.tag)}" placeholder="Tag" />
          </div>
          <div class="cms-two-col">
            <input type="url" data-rfield="url" value="${escapeHTML(r.url)}" placeholder="Instagram Reel URL" />
            <input type="url" data-rfield="videoUrl" value="${escapeHTML(r.videoUrl || '')}" placeholder="Cloudinary MP4 Video URL" />
          </div>
          <div class="cms-two-col">
            <input type="url" data-rfield="posterUrl" value="${escapeHTML(r.posterUrl || '')}" placeholder="Cover Image URL" />
            <input type="text" data-rfield="caption" value="${escapeHTML(r.caption)}" placeholder="Caption" />
          </div>
          <div class="cms-upload-bar">
            <label class="file-pill">
              Upload Video to Cloudinary
              <input type="file" accept="video/*" data-upload-reel-vid="${escapeHTML(r.id)}" />
            </label>
            <label class="file-pill">
              Upload Cover to Cloudinary
              <input type="file" accept="image/*" data-upload-reel-poster="${escapeHTML(r.id)}" />
            </label>
            <span class="upload-progress" data-rprogress="${escapeHTML(r.id)}"></span>
            <button type="button" class="delete-btn" data-delete-reel="${escapeHTML(r.id)}">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  };

  paintLists();

  // Cloudinary config save
  document.getElementById('cloudinary-cfg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    saveCloudinaryConfig({
      cloudName: String(f.get('cloudName') || ''),
      uploadPreset: String(f.get('uploadPreset') || ''),
      folder: String(f.get('folder') || 'brocode-tattoos'),
    });
    const pill = document.getElementById('cloud-status-pill');
    pill.textContent = `Connected: ${f.get('cloudName')}`;
    pill.classList.add('is-ready');
    document.getElementById('cloud-feedback').textContent = 'Cloudinary credentials saved.';
  });

  // Works interactions
  const worksEl = document.getElementById('admin-works-list');
  worksEl.addEventListener('input', (e) => {
    const row = e.target.closest('[data-work-id]');
    const field = e.target.dataset.wfield;
    if (!row || !field) return;
    const item = mediaStore.works.find((w) => w.id === row.dataset.workId);
    if (!item) return;
    item[field] = e.target.value;
    mediaStore.save();
  });

  worksEl.addEventListener('change', async (e) => {
    const workId = e.target.dataset.uploadWork;
    const file = e.target.files?.[0];
    if (!workId || !file) return;
    const prog = worksEl.querySelector(`[data-wprogress="${workId}"]`);
    try {
      prog.textContent = 'Uploading 0%...';
      const res = await uploadToCloudinary(file, 'image', (pct) => {
        prog.textContent = `Uploading ${pct}%...`;
      });
      const item = mediaStore.works.find((w) => w.id === workId);
      if (item) {
        item.imageUrl = res.url;
        mediaStore.save();
        paintLists();
      }
    } catch (err) {
      prog.textContent = err.message;
    }
  });

  worksEl.addEventListener('click', (e) => {
    const id = e.target.dataset.deleteWork;
    if (!id) return;
    mediaStore.deleteWork(id);
    paintLists();
  });

  document.getElementById('admin-add-work').addEventListener('click', () => {
    mediaStore.addWork();
    paintLists();
  });

  // Reels interactions
  const reelsEl = document.getElementById('admin-reels-list');
  reelsEl.addEventListener('input', (e) => {
    const row = e.target.closest('[data-reel-id]');
    const field = e.target.dataset.rfield;
    if (!row || !field) return;
    const item = mediaStore.reels.find((r) => r.id === row.dataset.reelId);
    if (!item) return;
    item[field] = e.target.value;
    mediaStore.save();
  });

  reelsEl.addEventListener('change', async (e) => {
    const vidId = e.target.dataset.uploadReelVid;
    const posterId = e.target.dataset.uploadReelPoster;
    const file = e.target.files?.[0];
    if (!file || (!vidId && !posterId)) return;

    const id = vidId || posterId;
    const prog = reelsEl.querySelector(`[data-rprogress="${id}"]`);
    try {
      prog.textContent = 'Uploading 0%...';
      const res = await uploadToCloudinary(file, vidId ? 'video' : 'image', (pct) => {
        prog.textContent = `Uploading ${pct}%...`;
      });
      const item = mediaStore.reels.find((r) => r.id === id);
      if (item) {
        if (vidId) item.videoUrl = res.url;
        else item.posterUrl = res.url;
        mediaStore.save();
        paintLists();
      }
    } catch (err) {
      prog.textContent = err.message;
    }
  });

  reelsEl.addEventListener('click', (e) => {
    const id = e.target.dataset.deleteReel;
    if (!id) return;
    mediaStore.deleteReel(id);
    paintLists();
  });

  document.getElementById('admin-add-reel').addEventListener('click', () => {
    mediaStore.addReel();
    paintLists();
  });

  document.getElementById('admin-download-json').addEventListener('click', () => {
    const blob = new Blob([mediaStore.exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studio-media.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('admin-reset-all').addEventListener('click', () => {
    mediaStore.resetAll();
    paintLists();
  });

  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    logoutAdmin();
    renderLogin(rootEl, mediaStore);
  });
}
