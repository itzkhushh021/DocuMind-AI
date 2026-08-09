import { useState } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const uploadFile = async () => {
    if (!file) {
      setMessage("Please select a PDF file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setMessage("Reading PDF...");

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
    }
  };

  return (
    <div style={{ padding: 40, fontFamily: "Arial" }}>
      <h1>📄 DocuMind AI</h1>

      <input
        type="file"
        accept=".pdf"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br />
      <br />

      <button onClick={uploadFile}>Upload PDF</button>

      <h3>Extracted Text:</h3>

      <div
        style={{
          whiteSpace: "pre-wrap",
          border: "1px solid #ccc",
          padding: "16px",
          borderRadius: "8px",
          maxWidth: "800px",
          background: "#f9f9f9",
        }}
      >
        {message}
      </div>
    </div>
  );
}

export default App;