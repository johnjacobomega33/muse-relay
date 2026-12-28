// Node HTTP adapter so the Vercel-style handler in api/index.js can run as a
// normal web service (e.g. Render free tier). No changes to the relay logic.
import http from 'node:http';
import handler from './api/index.js';

const port = Number(process.env.PORT) || 3000;
const server = http.createServer((req, res) => {
  Promise.resolve(handler(req, res)).catch((e) => {
    console.error(e);
    if (!res.headersSent) { res.statusCode = 500; res.setHeader('content-type', 'application/json'); }
    if (!res.writableEnded) res.end(JSON.stringify({ error: 'internal error' }));
  });
});
// Long-polls can hold a request open up to ~280 s; keep server timeouts above that.
server.requestTimeout = 0;
server.headersTimeout = 65_000;
server.keepAliveTimeout = 75_000;
server.listen(port, '0.0.0.0', () => console.log(`muse-relay listening on ${port}`));
