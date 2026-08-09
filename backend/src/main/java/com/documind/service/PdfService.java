package com.documind.service;

import com.documind.model.Document;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class PdfService {

    private static final Map<String, Document> documentStorage = new LinkedHashMap<>();

    public String extractTextFromPdf(InputStream inputStream) throws IOException {
        try (PDDocument document = PDDocument.load(inputStream)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    public Document storeDocument(String documentId, String fullText, String preview, String fileName) {
        Document document = new Document(documentId, fullText, preview, fileName);
        documentStorage.put(documentId, document);
        return document;
    }

    public Optional<Document> getDocument(String documentId) {
        return Optional.ofNullable(documentStorage.get(documentId));
    }

    public String generatePreview(String fullText) {
        if (fullText == null) {
            return "";
        }
        if (fullText.length() <= 500) {
            return fullText;
        }
        return fullText.substring(0, 500) + "...";
    }

    public String answerQuestion(String documentId, String question) {
        Optional<Document> optionalDocument = getDocument(documentId);
        if (optionalDocument.isEmpty()) {
            return "No document found. Please upload a PDF first.";
        }

        String fullText = optionalDocument.get().getFullText();
        if (fullText == null || fullText.isBlank()) {
            return "The uploaded document does not contain readable text.";
        }

        String lowerQuestion = question.toLowerCase(Locale.ROOT);

        if (lowerQuestion.contains("cgpa") || lowerQuestion.contains("gpa")) {
            String answer = extractCGPA(fullText);
            if (!answer.isEmpty()) {
                return answer;
            }
        }

        if (lowerQuestion.contains("name") && !lowerQuestion.contains("project")) {
            String answer = extractName(fullText);
            if (!answer.isEmpty()) {
                return answer;
            }
        }

        if (lowerQuestion.contains("phone") || lowerQuestion.contains("mobile") || lowerQuestion.contains("contact")) {
            String answer = extractPhone(fullText);
            if (!answer.isEmpty()) {
                return answer;
            }
        }

        if (lowerQuestion.contains("email")) {
            String answer = extractEmail(fullText);
            if (!answer.isEmpty()) {
                return answer;
            }
        }

        if (lowerQuestion.contains("skill")) {
            String answer = extractSkills(fullText);
            if (!answer.isEmpty()) {
                return answer;
            }
        }

        if (lowerQuestion.contains("summarize") || lowerQuestion.contains("summary")) {
            return generateSummary(fullText);
        }

        if (lowerQuestion.contains("project")) {
            return generateProjectResponse(fullText);
        }

        String genericAnswer = searchKeywordInText(fullText, question);
        if (!genericAnswer.isEmpty()) {
            return genericAnswer;
        }

        return "The information is not present in the uploaded document.";
    }

    private String extractCGPA(String text) {
        Pattern pattern = Pattern.compile("(?i)(cgpa|gpa)\\s*[:\\-]?\\s*([0-9]+\\.?[0-9]*)");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return "CGPA: " + matcher.group(2);
        }
        return "";
    }

    private String extractName(String text) {
        Pattern pattern = Pattern.compile("(?i)(name|full name|candidate)\\s*[:\\-]?\\s*([A-Z][a-zA-Z\\s]+)");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            String name = matcher.group(2).trim();
            if (name.length() < 80) {
                return "Name: " + name;
            }
        }

        String[] lines = text.split("\\r?\\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty() || trimmed.length() < 3 || trimmed.length() > 60) {
                continue;
            }
            if (trimmed.matches(".*@.*") || trimmed.matches(".*https?://.*") || trimmed.matches(".*\\d.*")) {
                continue;
            }
            if (trimmed.matches("[A-Za-z\\s]+")) {
                return "Name: " + trimmed;
            }
        }
        return "";
    }

    private String extractPhone(String text) {
        Pattern pattern = Pattern.compile("(?:\\+\\d{1,3}[\\s-]?)?(?:\\(?\\d{3}\\)?[\\s-]?)?\\d{3}[\\s-]?\\d{4}");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return "Phone: " + matcher.group().trim();
        }
        Pattern pattern2 = Pattern.compile("\\b\\d{10}\\b");
        Matcher matcher2 = pattern2.matcher(text);
        if (matcher2.find()) {
            return "Phone: " + matcher2.group();
        }
        return "";
    }

    private String extractEmail(String text) {
        Pattern pattern = Pattern.compile("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return "Email: " + matcher.group();
        }
        return "";
    }

    private String extractSkills(String text) {
        String[] lines = text.split("\\r?\\n");
        boolean inSkillsSection = false;
        List<String> extracted = new ArrayList<>();

        for (String line : lines) {
            String normalized = line.trim().toLowerCase();
            if (normalized.contains("skill")) {
                inSkillsSection = true;
                continue;
            }
            if (inSkillsSection) {
                if (normalized.isEmpty() || normalized.contains("experience") || normalized.contains("education") || normalized.contains("project") || normalized.contains("certification")) {
                    break;
                }
                String cleaned = line.trim().replaceAll("^[•\\-*\\s]+", "");
                if (!cleaned.isEmpty()) {
                    extracted.add(cleaned);
                }
            }
        }

        if (!extracted.isEmpty()) {
            return "Skills: " + String.join(", ", extracted);
        }

        String[] commonSkills = {"Java", "Python", "JavaScript", "React", "Spring Boot", "SQL", "MongoDB", "AWS", "Docker", "Kubernetes", "Git", "HTML", "CSS", "Node.js", "Machine Learning", "AI"};
        List<String> found = new ArrayList<>();
        String lowerText = text.toLowerCase(Locale.ROOT);
        for (String skill : commonSkills) {
            if (lowerText.contains(skill.toLowerCase())) {
                found.add(skill);
            }
        }

        if (!found.isEmpty()) {
            return "Skills: " + String.join(", ", found);
        }

        return "";
    }

    private String generateSummary(String text) {
        String[] lines = text.split("\\r?\\n");
        StringBuilder summary = new StringBuilder();
        int count = 0;

        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty() || trimmed.length() < 15) {
                continue;
            }
            if (trimmed.matches("[A-Z\\s]+") && trimmed.length() < 35) {
                continue;
            }
            summary.append(trimmed).append(" ");
            count++;
            if (count >= 4) {
                break;
            }
        }

        String result = summary.toString().trim();
        if (result.isEmpty()) {
            return "Summary: " + text.substring(0, Math.min(200, text.length()));
        }
        return "Summary: " + result;
    }

    private String generateProjectResponse(String text) {
        return "The document contains project-related information focused on software development, AI, and technical skills.";
    }

    private String searchKeywordInText(String text, String keyword) {
        String lowerKeyword = keyword.toLowerCase(Locale.ROOT);
        String[] lines = text.split("\\r?\\n");

        for (String line : lines) {
            String lowerLine = line.toLowerCase(Locale.ROOT);
            if (lowerLine.contains(lowerKeyword) && line.trim().length() > 20) {
                return line.trim();
            }
        }
        return "";
    }
}
