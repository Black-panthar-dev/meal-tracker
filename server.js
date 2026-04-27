require('dotenv').config({ path: '../.env' });
const http = require('http');
const analyzeHandler = require('./api/analyze-food');

const PORT = 3002; // Separate port to avoid conflict with Bid Writer

function createResponse(res) {
  return {
    status(code) {
      res.statusCode = code;
      return this;
    },
    json(payload) {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(payload));
    },
  };
}

const server = http.createServer((req, res) => {
  if (req.url !== '/api/analyze-food') {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }

  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', async () => {
    try {
      const body = Buffer.concat(chunks).toString();
      req.body = body ? JSON.parse(body) : {};
    } catch (error) {
      createResponse(res).status(400).json({ error: { message: 'Invalid JSON' } });
      return;
    }
    await analyzeHandler(req, createResponse(res));
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Meal Tracker API running on port ${PORT}`);
});