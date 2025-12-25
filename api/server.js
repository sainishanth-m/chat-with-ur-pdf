// Local development Express server (optional). Uses memory storage for uploads.
require('dotenv').config();

const express = require('express');
const multer = require('multer');
const path = require('path');
const uploadHandler = require('./upload_helper');
const chatHandler = require('./chat_backend');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
// Serve frontend from project root
app.use(express.static(path.join(__dirname, '..')));

// Use memory storage for local dev as well
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Store PDF text in memory (no database)
let pdfText = "";

// Upload PDF endpoint
app.post('/api/upload', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file || !req.file.buffer) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        const buffer = req.file.buffer;
        pdfText = await uploadHandler.extractTextFromPDFBuffer(buffer);

        const pdfDataUrl = `data:application/pdf;base64,${buffer.toString('base64')}`;

        res.json({ 
            success: true, 
            message: 'PDF uploaded successfully',
            filename: req.file.originalname,
            pdfUrl: pdfDataUrl,
            pdfText: pdfText
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to process PDF: ' + error.message });
    }
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({ error: 'Question is required' });
        }

        if (!pdfText) {
            return res.status(400).json({ error: 'No PDF uploaded. Please upload a PDF first.' });
        }

        const answer = await chatHandler.getAnswer(question, pdfText);
        res.json({ answer });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Failed to get answer: ' + error.message });
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;
