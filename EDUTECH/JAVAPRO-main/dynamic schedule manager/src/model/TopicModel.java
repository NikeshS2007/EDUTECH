package model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * TopicModel stores data and mathematical calculations for a specific subject.
 * Extends AbstractEntity to satisfy Inheritance & Abstraction requirements.
 */
public class TopicModel extends AbstractEntity {

    private int serialNumber;
    private String subjectName;
    private LocalDate examDate;
    private double initialMastery; // 1-10 scale
    private int favorabilityIndex; // 1 (low) to 3 (high)
    private final List<Double> testScores; // percentages 0-100

    public TopicModel(int serialNumber, String subjectName, LocalDate examDate, double initialMastery, int favorabilityIndex) {
        super();
        this.serialNumber = serialNumber;
        this.subjectName = subjectName;
        this.examDate = examDate;
        this.initialMastery = initialMastery;
        this.favorabilityIndex = favorabilityIndex;
        this.testScores = new ArrayList<>();
    }

    public int getSerialNumber() {
        return serialNumber;
    }

    public void setSerialNumber(int serialNumber) {
        this.serialNumber = serialNumber;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public LocalDate getExamDate() {
        return examDate;
    }

    public void setExamDate(LocalDate examDate) {
        this.examDate = examDate;
    }

    public double getInitialMastery() {
        return initialMastery;
    }

    public void setInitialMastery(double initialMastery) {
        this.initialMastery = initialMastery;
    }

    public int getFavorabilityIndex() {
        return favorabilityIndex;
    }

    public void setFavorabilityIndex(int favorabilityIndex) {
        this.favorabilityIndex = favorabilityIndex;
    }

    public List<Double> getTestScores() {
        return testScores;
    }

    public void addTestScore(double score) {
        this.testScores.add(score);
    }

    /**
     * Calculates days remaining until the exam.
     */
    public long daysRemaining() {
        long days = ChronoUnit.DAYS.between(LocalDate.now(), examDate);
        return Math.max(days, 0);
    }

    /**
     * Computes Effective Performance (Ep) on a normalized 0.0 - 1.0 scale.
     * Incorporates initial mastery (1-10) and logged test percentages (0-100).
     */
    public double computeEp() {
        double initialNormalized = Math.min(Math.max(initialMastery / 10.0, 0.0), 1.0);
        if (testScores.isEmpty()) {
            return initialNormalized;
        }

        double sum = 0.0;
        for (double score : testScores) {
            sum += score;
        }
        double avgTestNormalized = (sum / testScores.size()) / 100.0;
        avgTestNormalized = Math.min(Math.max(avgTestNormalized, 0.0), 1.0);

        // Weighted blend: 40% initial mastery, 60% dynamic test score trend
        double ep = (0.4 * initialNormalized) + (0.6 * avgTestNormalized);
        return Math.min(Math.max(ep, 0.05), 1.0); // Floor at 0.05
    }

    @Override
    public String getSummary() {
        return String.format("[%d] %s | Exam: %s | Days Left: %d | Mastery: %.1f | Ep: %.2f",
                serialNumber, subjectName, examDate, daysRemaining(), initialMastery, computeEp());
    }
}
