const { GoogleGenerativeAI } = require('@google/generative-ai');

// Lazy initialization - don't throw at module load time
// This allows the module to load even if API key is missing (will fail when function is called)
let genAI = null;

function getGenAI() {
    if (!genAI) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY environment variable is not set. Please set it in Vercel dashboard under Settings → Environment Variables.');
        }
        genAI = new GoogleGenerativeAI(apiKey);
    }
    return genAI;
}

// Get AI answer based on PDF text and user question
async function getAnswer(question, pdfText) {
    try {
        // Get or initialize Gemini client
        const client = getGenAI();
        
        // Use gemini-2.5-flash (available and supports generateContent)
        const model = client.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Detect if user wants a quiz, summary, or regular explanation
        const lowerQuestion = question.toLowerCase();
        const isQuiz = /quiz|question|test|exam/.test(lowerQuestion);
        const isSummary = /summary|summarize|brief|tldr|overview/.test(lowerQuestion);

        // Select a focused slice of the PDF text
        const context = selectContext(pdfText, question);

        let prompt = '';
        
        if (isQuiz) {
            prompt = `You are an expert educator creating quiz questions for exam preparation.

Based on the PDF content below, generate 3-5 multiple-choice quiz questions with clear answers.

Format your response as:
**Question 1:** [question text]
A) [option]
B) [option]
C) [option]
D) [option]
**Answer:** [correct letter and explanation]

Keep questions concise and educational.

PDF Content:
---
${context}
---

Based on the PDF, create quiz questions about: ${question}`;
        } else if (isSummary) {
            prompt = `You are a helpful study assistant. Provide a clean, concise summary for exam prep.

Use this format:
- Keep it brief (3-5 bullet points max)
- Use clear, simple language
- Focus on key concepts only
- Avoid repetition

PDF Content:
---
${context}
---

Summarize this for exam prep: ${question}`;
        } else {
            prompt = `You are a helpful study assistant for exam preparation. Answer clearly and concisely.

RULES:
1. Answer based ONLY on the PDF content provided
2. Use clear formatting: Use bullet points, bold for key terms, short paragraphs
3. Keep answers focused and avoid rambling
4. If info isn't in the PDF, say "This specific detail isn't covered in the PDF"
5. Organize your answer with clear sections if needed

PDF Content:
---
${context}
---

Question: ${question}

Provide a clear, well-formatted answer:`;
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const answer = response.text();

        return answer.trim();
    } catch (error) {
        if (error.message.includes('API key')) {
            throw error;
        }
        throw new Error('Failed to get AI response: ' + error.message);
    }
}

// Smart context selector: find chunks of text around keyword matches
function selectContext(pdfText, question) {
    if (!pdfText || pdfText.length === 0) return '';

    const lowerPdf = pdfText.toLowerCase();
    
    // Extract meaningful keywords from question (words > 3 chars, excluding common words)
    const stopWords = new Set(['what', 'when', 'where', 'which', 'about', 'explain', 'tell', 'give', 'find', 'show']);
    const keywords = question
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 3 && !stopWords.has(w));

    const maxContextChars = 5000;
    let context = '';

    // Strategy 1: If we have keywords, find and gather text around them
    if (keywords.length > 0) {
        const chunkSize = 500; // chars on each side of match
        const matches = new Map();

        for (const kw of keywords) {
            let index = lowerPdf.indexOf(kw);
            while (index !== -1 && matches.size < 5) {
                const start = Math.max(0, index - chunkSize);
                const end = Math.min(pdfText.length, index + kw.length + chunkSize);
                const chunk = pdfText.slice(start, end).trim();
                if (chunk.length > 50) {
                    matches.set(index, chunk);
                }
                index = lowerPdf.indexOf(kw, index + 1);
            }
        }

        if (matches.size > 0) {
            context = Array.from(matches.values()).join('\n\n');
        }
    }

    // Fallback: if no keywords or no matches, return the start of the document
    if (!context) {
        context = pdfText.slice(0, maxContextChars);
    }

    // Ensure we don't exceed max length
    if (context.length > maxContextChars) {
        context = context.slice(0, maxContextChars) + '...';
    }

    return context;
}

module.exports = {
    getAnswer
};
