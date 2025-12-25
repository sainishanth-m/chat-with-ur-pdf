const { getAnswer } = require('./chat_backend');

// Simple helper to read JSON body
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const body = await readJsonBody(req);
    const { question, pdfText } = body;

    if (!question) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Question is required' }));
    }

    if (!pdfText) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'No PDF uploaded. Please upload a PDF first.' }));
    }

    const answer = await getAnswer(question, pdfText);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ answer }));
  } catch (err) {
    console.error('chat function error:', err);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: err.message }));
  }
};
