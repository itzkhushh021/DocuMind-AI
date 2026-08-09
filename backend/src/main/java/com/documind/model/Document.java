package com.documind.model;

public class Document {
    private String id;
    private String fullText;
    private String preview;
    private String fileName;

    public Document(String id, String fullText, String preview, String fileName) {
        this.id = id;
        this.fullText = fullText;
        this.preview = preview;
        this.fileName = fileName;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFullText() {
        return fullText;
    }

    public void setFullText(String fullText) {
        this.fullText = fullText;
    }

    public String getPreview() {
        return preview;
    }

    public void setPreview(String preview) {
        this.preview = preview;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }
}
