import React, { useState, useRef, useEffect } from 'react';
import { Send, Upload, Loader, AlertCircle, CheckCircle } from 'lucide-react';

export default function App() {
  const [documentId, setDocumentId] = useState(null);
  const [preview, setPreview] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const BACKEND_URL = 'http://localhost:8081';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setSuccess('');
    setIsUploading(true);

    if (file.type !== 'application/pdf') {
      setError('Only PDF files allowed');
      setIsUploading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${BACKEND_URL}/api/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (!response.ok) {
        throw new Error(data.error || `Upload failed: ${response.status}`);
      }

      setDocumentId(data.documentId);
      setPreview(data.preview);
      setSuccess(`✓ Uploaded: ${file.name}`);
      setMessages([
        {
          id: 1,
          type: 'system',
          text: `Document loaded!\n\nFull text: ${data.fullTextLength} characters\n\nNow you can ask questions.`,
        },
      ]);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Upload error:', err);
      setError(`Upload failed: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!documentId) {
      setError('Upload a document first');
      return;
    }

    if (!inputValue.trim()) {
      return;
    }

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsLoading(true);
    setError('');

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), type: 'user', text: userMessage },
    ]);

    try {
      const response = await fetch(`${BACKEND_URL}/api/documents/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, question: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get answer');
      }

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, type: 'bot', text: data.answer },
      ]);
    } catch (err) {
      console.error('Question error:', err);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, type: 'error', text: `Error: ${err.message}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📄 DocuMind AI</h1>
        <p style={styles.subtitle}>Upload PDF & Ask Questions</p>
      </div>

      <div style={styles.mainContent}>
        <div style={styles.sidebar}>
          <div style={styles.uploadBox}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              disabled={isUploading}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              style={styles.uploadButton}
            >
              {isUploading ? (
                <>
                  <Loader size={32} color="#60a5fa" style={{ animation: 'spin 1s linear infinite' }} />
                  <p>Uploading...</p>
                </>
              ) : (
                <>
                  <Upload size={32} color="#60a5fa" />
                  <p>Click to upload PDF</p>
                </>
              )}
            </button>
          </div>

          {documentId && (
            <div style={styles.infoBox}>
              <CheckCircle size={16} color="#4ade80" />
              <span style={{ marginLeft: '8px' }}>Document Loaded ✓</span>
            </div>
          )}

          {preview && (
            <div style={styles.previewBox}>
              <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '8px' }}>PREVIEW</p>
              <p style={styles.previewText}>{preview}</p>
            </div>
          )}

          {error && (
            <div style={styles.errorBox}>
              <AlertCircle size={14} color="#f87171" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={styles.successBox}>
              <CheckCircle size={14} color="#4ade80" />
              <span>{success}</span>
            </div>
          )}
        </div>

        <div style={styles.chatContainer}>
          <div style={styles.messagesBox}>
            {messages.length === 0 && !documentId && (
              <div style={styles.emptyState}>
                <p>Upload a PDF to start</p>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} style={styles.messageWrapper(msg.type)}>
                <div style={styles.messageBubble(msg.type)}>
                  <p>{msg.text}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={styles.messageWrapper('bot')}>
                <div style={styles.messageBubble('bot')}>
                  <Loader size={16} color="#d1d5db" style={{ animation: 'spin 1s linear infinite' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {documentId ? (
            <form onSubmit={handleSendMessage} style={styles.formContainer}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about the document..."
                disabled={isLoading}
                style={styles.input}
              />
              <button type="submit" disabled={isLoading || !inputValue.trim()} style={styles.sendButton}>
                <Send size={18} />
              </button>
            </form>
          ) : (
            <div style={styles.emptyInput}>
              <p>Upload a document to start asking questions</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#111827',
    color: '#f3f4f6',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    backgroundColor: '#1f2937',
    borderBottom: '1px solid #374151',
    padding: '20px 30px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    background: 'linear-gradient(to right, #60a5fa, #a78bfa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  subtitle: {
    fontSize: '14px',
    color: '#9ca3af',
    margin: '0',
  },
  mainContent: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    gap: '20px',
    padding: '20px',
  },
  sidebar: {
    width: '300px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    overflowY: 'auto',
  },
  uploadBox: {
    border: '2px dashed #4b5563',
    borderRadius: '8px',
    padding: '24px',
    textAlign: 'center',
    cursor: 'pointer',
    backgroundColor: '#1f2937',
    transition: 'all 0.3s',
  },
  uploadButton: {
    background: 'none',
    border: 'none',
    color: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
  },
  infoBox: {
    backgroundColor: '#1f2937',
    border: '1px solid #374151',
    borderRadius: '6px',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    fontSize: '13px',
  },
  previewBox: {
    backgroundColor: '#1f2937',
    border: '1px solid #374151',
    borderRadius: '6px',
    padding: '12px',
    flex: 1,
    overflowY: 'auto',
  },
  previewText: {
    fontSize: '12px',
    color: '#9ca3af',
    margin: 0,
    lineHeight: '1.4',
  },
  errorBox: {
    backgroundColor: '#7f1d1d',
    border: '1px solid #dc2626',
    borderRadius: '6px',
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#fca5a5',
  },
  successBox: {
    backgroundColor: '#1f2d0a',
    border: '1px solid #22c55e',
    borderRadius: '6px',
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#86efac',
  },
  chatContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#1f2937',
    border: '1px solid #374151',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  messagesBox: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: '#6b7280',
  },
  messageWrapper: (type) => ({
    display: 'flex',
    justifyContent: type === 'user' ? 'flex-end' : 'flex-start',
  }),
  messageBubble: (type) => ({
    maxWidth: '70%',
    padding: '12px 16px',
    borderRadius: '8px',
    wordWrap: 'break-word',
    whiteSpace: 'pre-wrap',
    backgroundColor:
      type === 'user' ? '#1e40af' : type === 'error' ? '#7f1d1d' : '#374151',
    color: type === 'error' ? '#fca5a5' : '#f3f4f6',
    fontSize: '14px',
    lineHeight: '1.4',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  }),
  formContainer: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    borderTop: '1px solid #374151',
    backgroundColor: '#111827',
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '6px',
    backgroundColor: '#374151',
    border: '1px solid #4b5563',
    color: '#f3f4f6',
    outline: 'none',
    fontSize: '14px',
    fontFamily: 'inherit',
  },
  sendButton: {
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s',
  },
  emptyInput: {
    textAlign: 'center',
    padding: '20px',
    color: '#6b7280',
    fontSize: '14px',
    borderTop: '1px solid #374151',
  },
};
