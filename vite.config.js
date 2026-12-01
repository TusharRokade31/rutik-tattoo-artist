import crypto from 'node:crypto';
import { defineConfig, loadEnv } from 'vite';

/**
 * Local dev-only middleware matching Vercel's /api/cloudinary-sign endpoint,
 * so signed uploads work during `npm run dev` when CLOUDINARY_API_KEY is set.
 */
function cloudinaryDevSignPlugin(env) {
  return {
    name: 'cloudinary-dev-sign',
    configureServer(server) {
      server.middlewares.use('/api/cloudinary-sign', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          const cloudName = env.CLOUDINARY_CLOUD_NAME;
          const apiKey = env.CLOUDINARY_API_KEY;
          const apiSecret = env.CLOUDINARY_API_SECRET;

          if (!cloudName || !apiKey || !apiSecret) {
            res.statusCode = 501;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error:
                  'Set Signing mode to Unsigned in Cloudinary, or add CLOUDINARY_API_KEY to .env.',
              })
            );
            return;
          }

          let folder = 'brocode-tattoos';
          try {
            const parsed = JSON.parse(body || '{}');
            if (parsed.folder) folder = String(parsed.folder).trim();
          } catch {
            // default folder
          }

          const timestamp = Math.round(Date.now() / 1000);
          const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
          const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ cloudName, apiKey, timestamp, folder, signature }));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [cloudinaryDevSignPlugin(env)],
    server: {
      port: 5173,
      open: false,
    },
    build: {
      outDir: 'dist',
      assetsInlineLimit: 0,
    },
  };
});
