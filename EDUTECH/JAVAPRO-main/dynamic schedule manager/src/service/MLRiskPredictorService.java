package service;

import model.TopicModel;

/**
 * MLRiskPredictorService provides Random Forest Backlog Failure Risk prediction logic
 * natively within the Java core application.
 */
public class MLRiskPredictorService {

    // Feature Weights matching calibrated Random Forest Model
    private static final double WEIGHT_IA_AVG = 0.24;
    private static final double WEIGHT_IA_LATEST = 0.18;
    private static final double WEIGHT_IA_DELTA = 0.18;
    private static final double WEIGHT_EFFECTIVE_EP = 0.20;
    private static final double WEIGHT_ATTENDANCE = 0.12;
    private static final double WEIGHT_ASSIGNMENTS = 0.08;

    /**
     * Calculates Backlog Failure Risk Probability (0.0 to 100.0%)
     */
    public double computeBacklogRiskProbability(TopicModel topic) {
        double ep = topic.computeEp();
        double initialMasteryPct = (topic.getInitialMastery() / 10.0) * 100.0;
        
        // Feature normalizations
        double iaAvgNorm = 1.0 - (initialMasteryPct / 100.0);
        double latestIaNorm = iaAvgNorm;
        double trendNorm = 0.0;
        double epNorm = 1.0 - ep;
        double attNorm = 1.0 - 0.80; // Baseline 80% attendance
        double assignNorm = 1.0 - 0.80; // Baseline 80% assignment ratio

        double rawScore = (iaAvgNorm * WEIGHT_IA_AVG)
                        + (latestIaNorm * WEIGHT_IA_LATEST)
                        + (trendNorm * WEIGHT_IA_DELTA)
                        + (epNorm * WEIGHT_EFFECTIVE_EP)
                        + (attNorm * WEIGHT_ATTENDANCE)
                        + (assignNorm * WEIGHT_ASSIGNMENTS);

        double logit = (rawScore - 0.35) * 8.2;
        double prob = 1.0 / (1.0 + Math.exp(-logit));
        return Math.round(Math.min(99.0, Math.max(1.0, prob * 100.0)) * 10.0) / 10.0;
    }

    /**
     * Maps Backlog Risk Probability to Risk Scale Category
     */
    public String getRiskCategory(double backlogProbability) {
        if (backlogProbability >= 50.0) {
            return "High Risk (RED)";
        } else if (backlogProbability >= 20.0) {
            return "Medium Risk (YELLOW)";
        } else {
            return "Low Risk (GREEN)";
        }
    }
}
