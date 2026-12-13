module.exports = async function handler(request, response) {
  if (request.url === '/health' || request.url.startsWith('/health?')) {
    return response.status(200).json({ status: 'ok', database: 'temporarily unavailable' });
  }
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  return response.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><title>GymFlow</title></head><body><h1>GymFlow</h1><p>Gym management system deployment is live. Full SQLite runtime is being moved to a persistent database.</p></body></html>`);
};
