let currentPdfUrl = '';
let currentPdfText = ''; // Store extracted PDF text

// Handle file input change
document.getElementById('fileInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        uploadPDF(file);
    }
});

// Drag and drop handlers
const uploadArea = document.getElementById('uploadArea');

// Make upload area clickable
uploadArea.addEventListener('click', function(e) {
    if (e.target.tagName !== 'BUTTON') {
        document.getElementById('fileInput').click();
    }
});

uploadArea.addEventListener('dragover', function(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', function(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', function(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
        if (file.type === 'application/pdf') {
            uploadPDF(file);
        } else {
            alert('Please upload a PDF file (.pdf)');
        }
    }
});

// Upload PDF to server
async function uploadPDF(file) {
    const formData = new FormData();
    formData.append('pdf', file);

    // Show loading state
    const uploadArea = document.getElementById('uploadArea');
    const originalContent = uploadArea.innerHTML;
    uploadArea.innerHTML = '<div class="upload-icon">⏳</div><p class="upload-text">Processing PDF...</p>';

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            currentPdfUrl = data.pdfUrl;
            // Store PDF text if provided (for serverless functions)
            if (data.pdfText) {
                currentPdfText = data.pdfText;
            }
            showWorkspace(data.pdfUrl);
        } else {
            uploadArea.innerHTML = originalContent;
            alert('Error: ' + (data.error || 'Failed to upload PDF'));
        }
    } catch (error) {
        console.error('Upload error:', error);
        uploadArea.innerHTML = originalContent;
        alert('Failed to upload PDF. Please check your connection and try again.');
    }
}

// Show workspace after upload
function showWorkspace(pdfUrl) {
    document.getElementById('landingPage').style.display = 'none';
    document.getElementById('workspace').style.display = 'flex';
    document.getElementById('pdfViewer').src = pdfUrl;
}

// Reset app to landing page
function resetApp() {
    document.getElementById('landingPage').style.display = 'flex';
    document.getElementById('workspace').style.display = 'none';
    document.getElementById('chatContainer').innerHTML = `
        <div class="chat-message ai-message">
            <div class="message-content">
                Hello! I'm ready to answer questions about your PDF. What would you like to know?<br><br>
                <span style="font-size: 0.85em; color: #666;">Built by <a href="https://sainishanth.online" target="_blank" style="color: #3b82f6; text-decoration: none; font-weight: 500;">sainishanth</a></span>
            </div>
        </div>
    `;
    currentPdfUrl = '';
    currentPdfText = '';
}

// Handle Enter key press
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Send message to chat
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const question = input.value.trim();

    if (!question) {
        return;
    }

    // Add user message to chat
    addMessageToChat(question, 'user');
    input.value = '';

    // Disable send button and show loading
    const sendBtn = document.querySelector('.send-btn');
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<span class="loading"></span>';

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                question: question,
                pdfText: currentPdfText // Send PDF text with each request
            })
        });

        const data = await response.json();

        if (response.ok && data.answer) {
            addMessageToChat(data.answer, 'ai');
        } else {
            const errorMsg = data.error || 'Sorry, I encountered an error. Please try again.';
            addMessageToChat(errorMsg, 'ai');
        }
    } catch (error) {
        console.error('Chat error:', error);
        addMessageToChat('Sorry, I encountered an error. Please check your connection and try again.', 'ai');
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = 'Send';
    }
}

// Add message to chat container
function addMessageToChat(message, type) {
    const chatContainer = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // For AI messages, convert markdown to HTML for better readability
    if (type === 'ai') {
        contentDiv.innerHTML = formatMessageAsMarkdown(message);
    } else {
        contentDiv.textContent = message;
    }
    
    messageDiv.appendChild(contentDiv);
    chatContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Convert basic markdown to HTML for better formatting
function formatMessageAsMarkdown(text) {
    // Escape HTML
    let html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    
    // Convert **bold** to <strong>
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert *italic* to <em>
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Convert bullet points (lines starting with -)
    html = html.split('\n').map(line => {
        if (line.trim().startsWith('-')) {
            return '<li>' + line.trim().substring(1).trim() + '</li>';
        } else if (line.trim().startsWith('•')) {
            return '<li>' + line.trim().substring(1).trim() + '</li>';
        }
        return line;
    }).join('\n');
    
    // Wrap consecutive <li> in <ul>
    html = html.replace(/(<li>.*?<\/li>)/s, (match) => {
        return '<ul>' + match + '</ul>';
    });
    
    // Convert line breaks to <br> (but preserve paragraph breaks)
    html = html.replace(/\n\n+/g, '<\/p><p>').replace(/\n/g, '<br>');
    
    // Add paragraph wrapping
    if (!html.startsWith('<p>')) html = '<p>' + html;
    if (!html.endsWith('</p>')) html = html + '</p>';
    
    return html;
}
