# Chat with the PDF!

A simple full-stack web application that allows you to upload a PDF and ask questions about it using AI.

**Note**: This is a Node.js application All dependencies are managed through `package.json`.

## 🎯 Features

- Upload PDF files via drag-and-drop or file picker
- View uploaded PDF in the browser
- Ask questions about the PDF content
- Get AI-powered answers based only on the PDF text

## 🛠️ Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js + Express
- **PDF Processing**: pdf-parse
- **AI**: Google Gemini API

## 📦 Installation

1. Install Node.js (if not already installed)

2. Install dependencies:
```bash
npm install
```

3. Set up your Gemini API key:
   - Get your API key from: https://aistudio.google.com/app/apikey
   - Create a `.env` file in the root directory (same folder as `package.json`)
   - Add this line to the `.env` file: `GEMINI_API_KEY=your_actual_api_key_here`
   - Replace `your_actual_api_key_here` with your actual Gemini API key
   - **Important**: Never commit the `.env` file to git (it's already in `.gitignore`)
   
   Example `.env` file content:
   ```
   GEMINI_API_KEY=AIzaSyAbc123xyz...
   ```

## 🚀 Running the Application

1. Start the server:
```bash
npm start
```

2. Open your browser and go to:
```
http://localhost:3000
```

3. Upload a PDF and start chatting!

## 📁 Project Structure

```
chat-with-pdf/
│
├── backend/
│   ├── server.js      # Main Express server
│   ├── upload.js      # PDF upload and text extraction
│   └── chat.js        # AI chat handler
│
├── frontend/
│   ├── index.html     # Main HTML file
│   ├── style.css      # Styling
│   └── script.js      # Frontend JavaScript
│
├── package.json       # Node.js dependencies and scripts
├── requirements.txt   # List of dependencies (for reference)
├── .gitignore         # Git ignore file
└── README.md          # This file
```

## 💡 How It Works

1. **PDF Upload**: User uploads a PDF file
2. **Text Extraction**: Backend extracts text from PDF using pdf-parse
3. **Storage**: Extracted text is stored in memory (no database)
4. **Chat**: User asks questions, backend sends PDF text + question to Gemini API
5. **Response**: AI answers based only on the uploaded PDF content

## ⚠️ Important Notes

- Make sure to add your Gemini API key in the `.env` file before running
- The `.env` file is git-ignored for security
- The application stores PDF text in memory (no database required)
- Uploaded PDFs are temporarily stored in `backend/uploads/` folder (created automatically)
- Requires Node.js version 14 or higher

## 📝 Example Usage

1. Upload a PDF (e.g., lecture notes, research paper)
2. Ask: "What is the main topic of this document?"
3. Get AI answer based on the PDF content

## 🎓 For Students

This project is designed to be simple and easy to explain in viva:
- Clean, readable code
- Simple functions
- No complex architecture
- Easy to understand flow
