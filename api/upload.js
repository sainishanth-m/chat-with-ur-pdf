const multer = require('multer');
const { extractTextFromPDFBuffer } = require('./upload_helper');

// Use memory storage instead of disk storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'Method not allowed' }));
  }

  upload.single('pdf')(req, res, async (err) => {
    if (err) {
      console.error('multer error:', err);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: err.message }));
    }

    try {
      if (!req.file || !req.file.buffer) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: 'No PDF uploaded' }));
      }

      const pdfBuffer = req.file.buffer;
      const text = await extractTextFromPDFBuffer(pdfBuffer);
      const pdfDataUrl = `data:application/pdf;base64,${pdfBuffer.toString('base64')}`;

      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        success: true,
        message: 'PDF processed in memory',
        filename: req.file.originalname || '',
        pdfUrl: pdfDataUrl,
        pdfText: text
      }));
    } catch (ex) {
      console.error('upload handler error:', ex);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: ex.message }));
    }
  });
};
