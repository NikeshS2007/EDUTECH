package service;

import model.TopicModel;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * SchedulerService calculates Urgency Coefficients and distributes available
 * daily study hours across subjects based on Inverse Urgency Scaling.
 */
public class SchedulerService {

    private static final double MAX_HOURS_PER_SUBJECT_FRACTION = 0.5;
    private static final double MIN_DAYS_FLOOR = 1.0;

    private final List<TopicModel> topics;
    private double totalDailyHours;

    public SchedulerService(List<TopicModel> topics, double totalDailyHours) {
        this.topics = topics;
        this.totalDailyHours = totalDailyHours;
    }

    public double getTotalDailyHours() {
        return totalDailyHours;
    }

    public void setTotalDailyHours(double totalDailyHours) {
        this.totalDailyHours = totalDailyHours;
    }

    /**
     * Inverse Urgency Scaling calculation:
     * Urgency rises as Effective Performance (Ep) drops and days remaining shrinks.
     */
    public double computeUrgencyCoefficient(TopicModel topic) {
        double ep = topic.computeEp();
        double days = Math.max(topic.daysRemaining(), MIN_DAYS_FLOOR);
        double favorabilityWeight = 1.0 + (3 - topic.getFavorabilityIndex()) * 0.1;
        return favorabilityWeight * (1.0 - ep) / days;
    }

    /**
     * Distributes totalDailyHours proportionally to urgency coefficients,
     * applying per-subject caps and redistributing surplus.
     */
    public LinkedHashMap<TopicModel, Double> allocateHours() {
        LinkedHashMap<TopicModel, Double> allocation = new LinkedHashMap<>();
        if (topics.isEmpty()) {
            return allocation;
        }

        Map<TopicModel, Double> urgencies = new LinkedHashMap<>();
        double urgencySum = 0.0;
        for (TopicModel t : topics) {
            double u = computeUrgencyCoefficient(t);
            urgencies.put(t, u);
            urgencySum += u;
        }

        if (urgencySum <= 0.0) {
            double equalShare = totalDailyHours / topics.size();
            for (TopicModel t : topics) {
                allocation.put(t, equalShare);
            }
            return allocation;
        }

        double cap = totalDailyHours * MAX_HOURS_PER_SUBJECT_FRACTION;
        double remainingHours = totalDailyHours;
        double remainingUrgency = urgencySum;

        List<TopicModel> sorted = new ArrayList<>(topics);
        sorted.sort((a, b) -> Double.compare(urgencies.get(b), urgencies.get(a)));

        for (TopicModel t : sorted) {
            double u = urgencies.get(t);
            double share = (remainingUrgency > 0.0) ? (u / remainingUrgency) * remainingHours : 0.0;
            if (share > cap) {
                allocation.put(t, cap);
                remainingHours -= cap;
                remainingUrgency -= u;
            } else {
                allocation.put(t, share);
            }
        }
        return allocation;
    }
}
