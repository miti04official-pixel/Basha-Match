// Vercel serverless entry point for the BasaMatch Express API.
//
// Vercel serves the Vite frontend from `dist/` and routes `/api/*` here via
// the rewrite in `vercel.json`. The Express app is imported from the shared
// server module (which only calls `app.listen` when run directly).
import app from '../server/server.js';

export default function handler(req, res) {
  try {
    // The rewrite forwards the original API path as `__path`
    // (e.g. POST /api/auth/login -> /api?__path=auth/login).
    const parsed = new URL(req.url || '/', 'http://localhost');
    const forwardedPath = parsed.searchParams.get('__path');

    if (forwardedPath !== null) {
      parsed.searchParams.delete('__path');
      const query = parsed.searchParams.toString();
      req.url =
        '/api' +
        (forwardedPath ? '/' + forwardedPath : '') +
        (query ? '?' + query : '');
    }

    return app(req, res);
  } catch (err) {
    console.error('BasaMatch API adapter error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
}
