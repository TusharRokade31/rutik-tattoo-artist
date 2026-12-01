import {
  getCloudinaryConfig,
  saveCloudinaryConfig,
  uploadToCloudinary,
} from '../storage/cloudinaryClient.js';
import { authenticateAdmin, isAdminAuthenticated, logoutAdmin } from './auth.js';

const GITHUB_CFG_KEY = 'brocode_github_publish_cfg_v1';

function escapeHTML(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getGithubConfig() {
  try {
    return JSON.parse(localStorage.getItem(GITHUB_CFG_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveGithubConfig(cfg) {
  localStorage.setItem(GITHUB_CFG_KEY, JSON.stringify(cfg));
}

async function publishMediaJsonToGithub({ ownerRepo, branch = 'main', token }, jsonString) {
  const path = 'public/studio-media.json';
  const apiUrl = `https://api.github.com/repos/${ownerRepo.trim()}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  // Get existing file SHA if present
  let sha;
  const getResp = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getResp.ok) {
    const existing = await getResp.json();
    sha = existing.sha;
  }

  // Base64 encode UTF-8 safely
  const bytes = new TextEncoder().encode(jsonString);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const content = btoa(binary);

  const putResp = await fetch(apiUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'Update studio portfolio & reels media via /admin',
      content,
      branch: branch.trim() || 'main',
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putResp.ok) {
    const err = await putResp.json().catch(() => ({}));
    throw new Error(err.message || `GitHub publish failed (${putResp.status})`);
  }
  return putResp.json();
}

/**
 * Renders the hidden /admin login gate and authenticated Cloudinary + GitHub CMS.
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
    const ok = await authenticateAdmin(
      String(form.get('username') || ''),
      String(form.get('password') || '')
    );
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
  const gh = getGithubConfig();

  rootEl.innerHTML = `
    <div class="admin-shell">
      <header class="admin-topbar">
        <div class="admin-brand-row">
          <img src="/media/brocode-logo.jpg" alt="BroCode Tattoos" class="admin-logo" />
          <div>
            <p class="eyebrow">BroCode Tattoos · Admin</p>
            <h1>Cloudinary Media &amp; Live Publish</h1>
          </div>
        </div>
        <div class="admin-top-actions">
          <a href="/" class="btn-secondary btn-sm">Preview Site ↗</a>
          <button id="admin-copy-json" type="button" class="btn-secondary btn-sm">Copy studio-media.json</button>
          <button id="admin-download-json" type="button" class="btn-primary btn-sm">Download JSON</button>
          <button id="admin-logout-btn" type="button" class="btn-subtle">Sign Out</button>
        </div>
      </header>

      <p id="admin-global-status" class="admin-status" role="status" aria-live="polite"></p>

      <!-- CLOUDINARY SETTINGS -->
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>1. Cloudinary Upload Setup</h2>
            <p>Upload photos &amp; videos to Cloudinary and automatically catch their CDN URLs here.</p>
          </div>
          <span id="cloud-status-pill" class="cloud-pill ${cfg.cloudName && cfg.uploadPreset ? 'is-ready' : ''}">
            ${cfg.cloudName && cfg.uploadPreset ? `Preset Ready: ${escapeHTML(cfg.uploadPreset)}` : `Cloud: ${escapeHTML(cfg.cloudName || 'Not set')}`}
          </span>
        </div>

        <form id="cloudinary-cfg-form" class="cloud-form-grid">
          <label>
            <span>Cloud Name</span>
            <input type="text" name="cloudName" value="${escapeHTML(cfg.cloudName)}" placeholder="dcexfq2fb" required />
          </label>
          <label>
            <span>Unsigned Upload Preset</span>
            <input type="text" name="uploadPreset" value="${escapeHTML(cfg.uploadPreset)}" placeholder="e.g. brocode_unsigned" />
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

      <!-- ZERO-BACKEND GITHUB LIVE PUBLISH -->
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>2. Publish Directly to Live Site (Zero Backend)</h2>
            <p>
              Edits save immediately in your browser for preview. To push changes live for all visitors without a backend,
              publish <code>public/studio-media.json</code> directly to your GitHub repo so Vercel auto-redeploys.
            </p>
          </div>
        </div>

        <form id="github-publish-form" class="cloud-form-grid">
          <label>
            <span>GitHub Repo (owner/repo)</span>
            <input type="text" name="ownerRepo" value="${escapeHTML(gh.ownerRepo || '')}" placeholder="username/brocode-tattoos" required />
          </label>
          <label>
            <span>Branch</span>
            <input type="text" name="branch" value="${escapeHTML(gh.branch || 'main')}" placeholder="main" />
          </label>
          <label>
            <span>GitHub Token (repo contents write)</span>
            <input type="password" name="token" value="${escapeHTML(gh.token || '')}" placeholder="ghp_..." required />
          </label>
          <div class="cloud-save-col">
            <button type="submit" class="btn-primary">Publish Live to GitHub</button>
          </div>
        </form>
        <p id="github-feedback" class="admin-status"></p>
      </section>

      <!-- TATTOO PORTFOLIO -->
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>3. Tattoo Portfolio (${mediaStore.works.length})</h2>
            <p>Upload a tattoo photo to Cloudinary—the CDN URL is caught automatically into the item below.</p>
          </div>
          <button id="admin-add-work" type="button" class="btn-primary btn-sm">+ Add Tattoo Piece</button>
        </div>
        <div id="admin-works-list" class="admin-items-list"></div>
      </section>

      <!-- INSTAGRAM REELS CAROUSEL -->
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>4. Autoplaying Reels Carousel (${mediaStore.reels.length})</h2>
            <p>Upload MP4/WebM videos to Cloudinary for coverless native autoplay, or paste Instagram Reel links.</p>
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

  const setGlobalStatus = (msg) => {
    const el = document.getElementById('admin-global-status');
    if (el) el.textContent = msg;
  };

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
            <input type="url" data-wfield="imageUrl" value="${escapeHTML(w.imageUrl)}" placeholder="Caught Cloudinary / Image URL" />
          </div>
          <textarea rows="2" data-wfield="description" placeholder="Description">${escapeHTML(w.description)}</textarea>
          <div class="cms-upload-bar">
            <label class="file-pill">
              Upload Photo to Cloudinary
              <input type="file" accept="image/*" data-upload-work="${escapeHTML(w.id)}" />
            </label>
            <button type="button" class="btn-subtle" data-copy-url="${escapeHTML(w.imageUrl)}">Copy URL</button>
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
              : `<img src="/media/brocode-logo.jpg" alt="${escapeHTML(r.title)}" />`
          }
        </div>
        <div class="cms-fields">
          <div class="cms-two-col">
            <input type="text" data-rfield="title" value="${escapeHTML(r.title)}" placeholder="Reel Title" />
            <input type="text" data-rfield="tag" value="${escapeHTML(r.tag)}" placeholder="Tag" />
          </div>
          <div class="cms-two-col">
            <input type="url" data-rfield="url" value="${escapeHTML(r.url)}" placeholder="https://www.instagram.com/reel/..." />
            <input type="url" data-rfield="videoUrl" value="${escapeHTML(r.videoUrl || '')}" placeholder="Or Cloudinary MP4 Video URL" />
          </div>
          <input type="text" data-rfield="caption" value="${escapeHTML(r.caption)}" placeholder="Caption" />
          <div class="cms-upload-bar">
            <label class="file-pill">
              Upload Video to Cloudinary
              <input type="file" accept="video/*" data-upload-reel-vid="${escapeHTML(r.id)}" />
            </label>
            ${
              r.videoUrl
                ? `<button type="button" class="btn-subtle" data-copy-url="${escapeHTML(r.videoUrl)}">Copy Video URL</button>`
                : ''
            }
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

  // Copy URL buttons
  rootEl.addEventListener('click', async (e) => {
    const url = e.target.dataset.copyUrl;
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setGlobalStatus(`Copied URL: ${url}`);
    } catch {
      setGlobalStatus(`URL: ${url}`);
    }
  });

  // Cloudinary config save
  document.getElementById('cloudinary-cfg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const cloudName = String(f.get('cloudName') || '');
    const uploadPreset = String(f.get('uploadPreset') || '');
    saveCloudinaryConfig({
      cloudName,
      uploadPreset,
      folder: String(f.get('folder') || 'brocode-tattoos'),
    });
    const pill = document.getElementById('cloud-status-pill');
    pill.textContent = uploadPreset
      ? `Preset Ready: ${uploadPreset}`
      : `Cloud: ${cloudName}`;
    pill.classList.toggle('is-ready', Boolean(cloudName && uploadPreset));
    document.getElementById('cloud-feedback').textContent = 'Cloudinary config saved.';
  });

  // GitHub direct publish
  document.getElementById('github-publish-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const ownerRepo = String(f.get('ownerRepo') || '').trim();
    const branch = String(f.get('branch') || 'main').trim();
    const token = String(f.get('token') || '').trim();
    const fb = document.getElementById('github-feedback');

    saveGithubConfig({ ownerRepo, branch, token });
    fb.textContent = 'Publishing public/studio-media.json to GitHub...';

    try {
      await publishMediaJsonToGithub({ ownerRepo, branch, token }, mediaStore.exportJSON());
      fb.textContent =
        'Published! Committed public/studio-media.json to GitHub — Vercel will redeploy your live site shortly.';
    } catch (err) {
      fb.textContent = `Publish error: ${err.message}`;
    }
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
        setGlobalStatus(`Uploaded & caught URL: ${res.url}`);
      }
    } catch (err) {
      prog.textContent = err.message;
      setGlobalStatus(`Upload failed: ${err.message}`);
    }
  });

  worksEl.addEventListener('click', (e) => {
    const id = e.target.dataset.deleteWork;
    if (!id) return;
    mediaStore.deleteWork(id);
    paintLists();
    setGlobalStatus('Removed portfolio item (saved locally).');
  });

  document.getElementById('admin-add-work').addEventListener('click', () => {
    mediaStore.addWork();
    paintLists();
    setGlobalStatus('Added new portfolio slot.');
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
    const file = e.target.files?.[0];
    if (!file || !vidId) return;

    const prog = reelsEl.querySelector(`[data-rprogress="${vidId}"]`);
    try {
      prog.textContent = 'Uploading 0%...';
      const res = await uploadToCloudinary(file, 'video', (pct) => {
        prog.textContent = `Uploading ${pct}%...`;
      });
      const item = mediaStore.reels.find((r) => r.id === vidId);
      if (item) {
        item.videoUrl = res.url;
        mediaStore.save();
        paintLists();
        setGlobalStatus(`Uploaded video & caught URL: ${res.url}`);
      }
    } catch (err) {
      prog.textContent = err.message;
      setGlobalStatus(`Video upload failed: ${err.message}`);
    }
  });

  reelsEl.addEventListener('click', (e) => {
    const id = e.target.dataset.deleteReel;
    if (!id) return;
    mediaStore.deleteReel(id);
    paintLists();
    setGlobalStatus('Removed reel item (saved locally).');
  });

  document.getElementById('admin-add-reel').addEventListener('click', () => {
    mediaStore.addReel();
    paintLists();
    setGlobalStatus('Added new reel slot.');
  });

  document.getElementById('admin-copy-json').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(mediaStore.exportJSON());
      setGlobalStatus('Copied studio-media.json to clipboard — paste into public/studio-media.json.');
    } catch {
      setGlobalStatus('Copy blocked; use Download JSON instead.');
    }
  });

  document.getElementById('admin-download-json').addEventListener('click', () => {
    const blob = new Blob([mediaStore.exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studio-media.json';
    a.click();
    URL.revokeObjectURL(url);
    setGlobalStatus('Downloaded studio-media.json.');
  });

  document.getElementById('admin-reset-all').addEventListener('click', () => {
    mediaStore.resetAll();
    paintLists();
    setGlobalStatus('Restored default studio-media.json entries.');
  });

  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    logoutAdmin();
    renderLogin(rootEl, mediaStore);
  });
}
