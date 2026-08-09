import { useState } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const uploadFile = async () => {
    if (!file) {
      setMessage("Please select a PDF file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "http://localhost:8081/api/documents/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const text = await response.text();
      setMessage(text);
    } catch (error) {
      setMessage("Upload failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>📄</div>

        <h1 style={styles.title}>DocuMind AI</h1>
        <p style={styles.subtitle}>
          Upload a PDF and extract its content instantly with AI-ready processing.
        </p>

        <label style={styles.uploadBox}>
          <input
            type="file"
            accept=".pdf"
            style={{ display: "none" }}
            onChange={(e) => setFile(e.target.files[0])}
          />

          <div style={{ fontSize: 36 }}>⬆️</div>
          <div style={{ marginTop: 10, fontWeight: 600 }}>
            {file ? file.name : "Choose PDF file"}
          </div>
          <div style={{ fontSize: 14, color: "#94a3b8", marginTop: 6 }}>
            Drag & drop or click to browse
          </div>
        </label>

        <button
          style={styles.button}
          onClick={uploadFile}
          disabled={loading}
        >
          {loading ? "Reading PDF..." : "Upload & Extract"}
        </button>

        {message && (
          <div style={styles.result}>
            <div style={styles.resultHeader}>Extracted Text</div>
            <div style={styles.resultText}>{message}</div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top, #1e293b 0%, #0f172a 45%, #020617 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    fontFamily:
      "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: 760,
    background: "rgba(15, 23, 42, 0.82)",
    border: "1px solid rgba(148, 163, 184, 0.18)",
    borderRadius: 28,
    padding: 36,
    backdropFilter: "blur(18px)",
    boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
  },

  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 34,
    marginBottom: 24,
  },

  title: {
    color: "#f8fafc",
    fontSize: 42,
    fontWeight: 800,
    margin: 0,
    letterSpacing: -1,
  },

  subtitle: {
    color: "#94a3b8",
    marginTop: 12,
    marginBottom: 28,
    lineHeight: 1.6,
    fontSize: 16,
  },

  uploadBox: {
    border: "2px dashed rgba(99, 102, 241, 0.45)",
    borderRadius: 22,
    padding: "36px 24px",
    textAlign: "center",
    color: "#e2e8f0",
    cursor: "pointer",
    background: "rgba(30, 41, 59, 0.55)",
    transition: "all 0.2s ease",
  },

  button: {
    width: "100%",
    marginTop: 22,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "white",
    border: "none",
    borderRadius: 18,
    padding: "16px 22px",
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 14px 32px rgba(99, 102, 241, 0.35)",
  },

  result: {
    marginTop: 28,
    background: "rgba(2, 6, 23, 0.72)",
    border: "1px solid rgba(148, 163, 184, 0.16)",
    borderRadius: 22,
    overflow: "hidden",
  },

  resultHeader: {
    padding: "16px 20px",
    borderBottom: "1px solid rgba(148, 163, 184, 0.12)",
    color: "#f8fafc",
    fontWeight: 700,
    fontSize: 15,
  },

  resultText: {
    padding: 20,
    color: "#e2e8f0",
    whiteSpace: "pre-wrap",
    lineHeight: 1.75,
    maxHeight: 320,
    overflowY: "auto",
    fontSize: 15,
  },
};

export default App;