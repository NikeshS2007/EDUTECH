package menu;

import model.TopicModel;

import java.util.List;
import java.util.Map;

/**
 * Menu is responsible for console interface display, menu rendering,
 * and tabular formatting for subjects and hour allocations.
 */
public class Menu {

    public void printAuthMenu() {
        System.out.println();
        System.out.println("=================================================");
        System.out.println("   EDUTECH Engine - Authentication System");
        System.out.println("=================================================");
        System.out.println(" 1. Login");
        System.out.println(" 2. Sign Up (New Student)");
        System.out.println(" 3. Exit");
        System.out.print("Choose an option: ");
    }

    public void printMainMenu(String userEmail) {
        System.out.println();
        System.out.println("=================================================");
        System.out.println(" EDUTECH - Dynamic Backlog & Scheduling Engine");
        System.out.println(" Logged in as: " + userEmail);
        System.out.println("=================================================");
        System.out.println(" [CREATE] 1. Add New Subject");
        System.out.println(" [READ]   2. View Subject Table");
        System.out.println(" [READ]   3. Search Subject");
        System.out.println(" [UPDATE] 4. Update Subject Details");
        System.out.println(" [UPDATE] 5. Log Test Score");
        System.out.println(" [DELETE] 6. Delete Subject");
        System.out.println(" [ENGINE] 7. Compute Study Hour Allocation");
        System.out.println(" [FILE]   8. Save Data to CSV");
        System.out.println(" [FILE]   9. Load Data from CSV");
        System.out.println(" [EXIT]  10. Logout & Exit");
        System.out.print("Choose an option: ");
    }

    public void printTable(List<TopicModel> topics) {
        System.out.println();
        if (topics == null || topics.isEmpty()) {
            System.out.println("No subjects currently logged in your study plan.");
            return;
        }
        System.out.println("-------------------------------------------------------------------------------");
        System.out.printf("%-5s %-18s %-12s %-10s %-9s %-9s %-6s%n",
                "S.No", "Subject", "Exam Date", "DaysLeft", "Mastery", "Fav(1-3)", "Ep");
        System.out.println("-------------------------------------------------------------------------------");
        for (TopicModel t : topics) {
            System.out.printf("%-5d %-18s %-12s %-10d %-9.1f %-9d %-6.2f%n",
                    t.getSerialNumber(),
                    truncate(t.getSubjectName(), 17),
                    t.getExamDate(),
                    t.daysRemaining(),
                    t.getInitialMastery(),
                    t.getFavorabilityIndex(),
                    t.computeEp());
        }
        System.out.println("-------------------------------------------------------------------------------");
        System.out.println("Logged Test Scores (Oldest -> Recent):");
        for (TopicModel t : topics) {
            System.out.println("  * " + t.getSubjectName() + ": " +
                    (t.getTestScores().isEmpty() ? "[No scores logged yet]" : t.getTestScores()));
        }
    }

    public void printAllocation(Map<TopicModel, Double> allocation, double totalDailyHours) {
        System.out.println();
        System.out.println("=================================================");
        System.out.println(" DAILY STUDY HOUR ALLOCATION PLAN (" + String.format("%.1f", totalDailyHours) + " hrs total)");
        System.out.println("=================================================");
        if (allocation.isEmpty()) {
            System.out.println("No subjects available for allocation.");
            return;
        }
        for (Map.Entry<TopicModel, Double> entry : allocation.entrySet()) {
            TopicModel topic = entry.getKey();
            double hours = entry.getValue();
            long mins = Math.round(hours * 60);
            System.out.printf("  * %-18s -> %5.2f hrs  (%d mins/day)%n",
                    truncate(topic.getSubjectName(), 18), hours, mins);
        }
        System.out.println("=================================================");
    }

    private String truncate(String text, int maxLen) {
        if (text == null) return "";
        if (text.length() <= maxLen) return text;
        return text.substring(0, maxLen - 3) + "...";
    }
}
