/**
 * Free-tier Cloudinary upload client for images and videos.
 * Uses an Unsigned Upload Preset directly in the browser, or falls back
 * to `/api/cloudinary-sign` when deployed with server-side API credentials.
 */

const CLOUDINARY_CONFIG_KEY = 'brocode_cloudinary_cfg_v1';

export function getCloudinaryConfig() {
  const envCloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
  const envPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
  try {
    const stored = JSON.parse(localStorage.getItem(CLOUDINARY_CONFIG_KEY) || '{}');
    return {
      cloudName: stored.cloudName || envCloud,
      uploadPreset: stored.uploadPreset || envPreset,
      folder: stored.folder || 'brocode-tattoos',
    };
  } catch {
    return { cloudName: envCloud, uploadPreset: envPreset, folder: 'brocode-tattoos' };
  }
}

export function saveCloudinaryConfig({ cloudName, uploadPreset, folder = 'brocode-tattoos' }) {
  localStorage.setItem(
    CLOUDINARY_CONFIG_KEY,
    JSON.stringify({
      cloudName: cloudName.trim(),
      uploadPreset: uploadPreset.trim(),
      folder: folder.trim() || 'brocode-tattoos',
    })
  );
}

export function optimizeCloudinaryUrl(url, resourceType = 'image') {
  if (!url || !url.includes('res.cloudinary.com') || url.includes('/f_auto')) {
    return url;
  }
  const marker = `/${resourceType}/upload/`;
  if (!url.includes(marker)) return url;
  return url.replace(marker, `${marker}f_auto,q_auto/`);
}

async function fetchServerSignature(folder) {
  const resp = await fetch('/api/cloudinary-sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder }),
  });
  if (!resp.ok) {
    throw new Error('No Unsigned Upload Preset set and signed endpoint is unavailable.');
  }
  return resp.json();
}

export async function uploadToCloudinary(file, resourceType = 'auto', onProgress = null) {
  const { cloudName, uploadPreset, folder } = getCloudinaryConfig();

  const formData = new FormData();
  formData.append('file', file);

  let targetCloud = cloudName;

  if (cloudName && uploadPreset) {
    formData.append('upload_preset', uploadPreset);
    if (folder) formData.append('folder', folder);
  } else {
    const sig = await fetchServerSignature(folder);
    targetCloud = sig.cloudName;
    formData.append('api_key', sig.apiKey);
    formData.append('timestamp', String(sig.timestamp));
    formData.append('signature', sig.signature);
    formData.append('folder', sig.folder);
  }

  return new Promise((resolve, reject) => {
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      targetCloud
    )}/${resourceType}/upload`;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          const detectedType = res.resource_type === 'video' ? 'video' : 'image';
          resolve({
            url: optimizeCloudinaryUrl(res.secure_url, detectedType),
            rawUrl: res.secure_url,
            publicId: res.public_id,
            resourceType: detectedType,
          });
        } else {
          const msg = res?.error?.message || `Cloudinary upload failed (${xhr.status})`;
          if (msg.toLowerCase().includes('whitelisted for unsigned')) {
            reject(
              new Error(
                'Preset is set to Signed. In Cloudinary → Settings → Upload → Upload presets, edit your preset and change Signing mode to "Unsigned".'
              )
            );
          } else {
            reject(new Error(msg));
          }
        }
      } catch {
        reject(new Error('Unexpected response from Cloudinary.'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading to Cloudinary.'));
    xhr.send(formData);
  });
}
