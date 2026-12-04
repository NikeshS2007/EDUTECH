package util;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.regex.Pattern;

/**
 * Validation utility for secure user inputs.
 * Satisfies "Secure Input & Error Handling (Exceptions)" criteria.
 */
public class Validation {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[\\w.+-]+@[\\w-]+\\.[a-zA-Z]{2,}$");

    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    public static boolean isValidPassword(String password) {
        return password != null && password.length() >= 6;
    }

    public static LocalDate parseDate(String dateStr) throws IllegalArgumentException {
        try {
            LocalDate date = LocalDate.parse(dateStr.trim());
            if (date.isBefore(LocalDate.now())) {
                throw new IllegalArgumentException("Exam date cannot be in the past.");
            }
            return date;
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid date format. Use yyyy-MM-dd (e.g. 2026-10-15).");
        }
    }

    public static double parseMastery(String masteryStr) throws IllegalArgumentException {
        try {
            double mastery = Double.parseDouble(masteryStr.trim());
            if (mastery < 1.0 || mastery > 10.0) {
                throw new IllegalArgumentException("Mastery must be between 1.0 and 10.0.");
            }
            return mastery;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Please enter a valid numeric value for mastery.");
        }
    }

    public static int parseFavorability(String favStr) throws IllegalArgumentException {
        try {
            int fav = Integer.parseInt(favStr.trim());
            if (fav < 1 || fav > 3) {
                throw new IllegalArgumentException("Favorability index must be 1 (Low), 2 (Medium), or 3 (High).");
            }
            return fav;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Please enter a whole number between 1 and 3.");
        }
    }
}
