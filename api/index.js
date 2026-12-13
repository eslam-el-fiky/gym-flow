module.exports = async function handler(request, response) {
  if (request.url === '/health' || request.url.startsWith('/health?')) {
    return response.status(200).json({ status: 'ok', database: 'temporarily unavailable' });
  }
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  return response.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GymFlow</title><meta name="description" content="GymFlow - gym membership, attendance, payments and scheduling."><meta property="og:title" content="GymFlow"><meta property="og:description" content="Full-stack gym membership and operations management system."><meta property="og:type" content="website"><meta property="og:url" content="https://gym-flow-eslam.vercel.app"></head><body><h1>GymFlow</h1><p>Gym management system deployment is live. Full SQLite runtime is being moved to a persistent database.</p></body></html>`);
};
