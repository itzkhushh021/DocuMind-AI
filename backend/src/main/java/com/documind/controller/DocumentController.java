package com.documind.controller;

import com.documind.service.PdfService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    @Autowired
    private PdfService pdfService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadPdf(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
            }

            if (!"application/pdf".equals(file.getContentType())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Only PDF files are allowed"));
            }

            String fullText = pdfService.extractTextFromPdf(file.getInputStream());
            if (fullText == null || fullText.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "PDF contains no readable text"));
            }

            String documentId = UUID.randomUUID().toString();
            String preview = pdfService.generatePreview(fullText);
            pdfService.storeDocument(documentId, fullText, preview, file.getOriginalFilename());

            Map<String, String> response = new HashMap<>();
            response.put("documentId", documentId);
            response.put("fileName", file.getOriginalFilename());
            response.put("preview", preview);
            response.put("fullTextLength", String.valueOf(fullText.length()));

            return ResponseEntity.ok(response);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process PDF: " + e.getMessage()));
        }
    }

    @PostMapping("/ask")
    public ResponseEntity<?> askQuestion(@RequestBody Map<String, String> request) {
        try {
            String documentId = request.get("documentId");
            String question = request.get("question");

            if (documentId == null || documentId.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Document ID is required"));
            }
            if (question == null || question.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Question is required"));
            }

            String answer = pdfService.answerQuestion(documentId, question);

            Map<String, String> response = new HashMap<>();
            response.put("answer", answer);
            response.put("documentId", documentId);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process question: " + e.getMessage()));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(Map.of("status", "Backend is running on port 8081"));
    }
}
