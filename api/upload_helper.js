const pdf = require('pdf-parse');
const fs = require('fs');

// Extract text from PDF file path
async function extractTextFromPDF(filePath) {
    try {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    } catch (error) {
        throw new Error('Failed to extract text from PDF: ' + error.message);
    }
}

// Extract text from a PDF Buffer (useful in serverless functions)
async function extractTextFromPDFBuffer(buffer) {
    try {
        const data = await pdf(buffer);
        return data.text;
    } catch (error) {
        throw new Error('Failed to extract text from PDF buffer: ' + error.message);
    }
}

module.exports = {
    extractTextFromPDF,
    extractTextFromPDFBuffer
};
