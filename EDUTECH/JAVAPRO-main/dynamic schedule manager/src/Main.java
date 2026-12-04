import menu.Menu;
import model.TopicModel;
import repository.TopicRepository;
import service.AuthService;
import service.SchedulerService;
import util.FileManager;
import util.Validation;

import java.io.File;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Scanner;

/**
 * EDUTECH - Dynamic Backlog Mitigation & Adaptive Workload Scheduling Engine.
 * Main entry point wiring together Model, Service, Repository, Util, and Menu components.
 */
public class Main {

    private static final Scanner scanner = new Scanner(System.in);
    private static final List<TopicModel> topics = new ArrayList<>();
    private static final Menu menu = new Menu();
    private static final TopicRepository topicRepo = new TopicRepository();
    private static final AuthService authService = new AuthService();

    private static double totalDailyHours = 6.0;
    private static String currentUserEmail;
    private static String dataFile;

    public static void main(String[] args) {
        System.out.println("===================================================================");
        System.out.println(" Welcome to EDUTECH - Dynamic Backlog & Workload Scheduling Engine");
        System.out.println("===================================================================");

        FileManager.log("Application started.");

        // Start background monitoring thread (demonstrates multithreading requirement)
        Thread monitorThread = new Thread(() -> {
            try {
                while (true) {
                    Thread.sleep(60000); // 1 minute pulse
                    FileManager.log("System health check pulse: Active subjects count = " + topics.size());
                }
            } catch (InterruptedException ignored) {
                // Thread shutdown
            }
        });
        monitorThread.setDaemon(true);
        monitorThread.start();

        authenticate();
        dataFile = dataFileFor(currentUserEmail);

        // Auto-load data if file exists
        try {
            List<TopicModel> loaded = topicRepo.load(dataFile);
            if (!loaded.isEmpty()) {
                topics.addAll(loaded);
                System.out.println("[INFO] Auto-loaded " + loaded.size() + " subject(s) for " + currentUserEmail);
            }
        } catch (Exception e) {
            System.out.println("[WARN] Could not auto-load subject data: " + e.getMessage());
        }

        boolean running = true;
        while (running) {
            menu.printMainMenu(currentUserEmail);
            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    addSubject();
                    break;
                case "2":
                    menu.printTable(topics);
                    break;
                case "3":
                    searchSubject();
                    break;
                case "4":
                    updateSubject();
                    break;
                case "5":
                    logTestScore();
                    break;
                case "6":
                    deleteSubject();
                    break;
                case "7":
                    computeSchedule();
                    break;
                case "8":
                    saveData();
                    break;
                case "9":
                    loadData();
                    break;
                case "10":
                    saveData();
                    running = false;
                    System.out.println("Thank you for using EDUTECH Engine. Goodbye!");
                    FileManager.log("User " + currentUserEmail + " logged out.");
                    break;
                default:
                    System.out.println("[ERROR] Invalid option selected. Please choose between 1 and 10.");
            }
        }
        scanner.close();
    }

    private static void authenticate() {
        while (currentUserEmail == null) {
            menu.printAuthMenu();
            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    loginFlow();
                    break;
                case "2":
                    signUpFlow();
                    break;
                case "3":
                    System.out.println("Exiting EDUTECH Engine. Goodbye!");
                    FileManager.log("Application closed at auth gate.");
                    System.exit(0);
                    break;
                default:
                    System.out.println("[ERROR] Invalid option. Try again.");
            }
        }
    }

    private static void loginFlow() {
        System.out.print("Enter Email: ");
        String email = scanner.nextLine().trim();
        System.out.print("Enter Password: ");
        String password = scanner.nextLine();

        if (authService.login(email, password)) {
            currentUserEmail = email.toLowerCase();
            System.out.println("[SUCCESS] Login successful! Welcome back, " + currentUserEmail);
            FileManager.log("Successful login: " + currentUserEmail);
        } else {
            System.out.println("[ERROR] Invalid email or password.");
            FileManager.log("Failed login attempt for: " + email);
        }
    }

    private static void signUpFlow() {
        System.out.print("Enter Email: ");
        String email = scanner.nextLine().trim();

        if (!Validation.isValidEmail(email)) {
            System.out.println("[ERROR] Invalid email address format (e.g. student@domain.com).");
            return;
        }

        if (authService.userExists(email)) {
            System.out.println("[ERROR] An account with this email already exists. Please log in.");
            return;
        }

        String password;
        while (true) {
            System.out.print("Create Password (min 6 chars): ");
            password = scanner.nextLine();
            if (!Validation.isValidPassword(password)) {
                System.out.println("[ERROR] Password too short. Minimum 6 characters required.");
                continue;
            }
            System.out.print("Confirm Password: ");
            String confirm = scanner.nextLine();
            if (!password.equals(confirm)) {
                System.out.println("[ERROR] Passwords do not match. Try again.");
                continue;
            }
            break;
        }

        if (authService.signUp(email, password)) {
            currentUserEmail = email.toLowerCase();
            System.out.println("[SUCCESS] Account created successfully. Welcome, " + currentUserEmail);
            FileManager.log("New user registered: " + currentUserEmail);
        } else {
            System.out.println("[ERROR] Account registration failed.");
        }
    }

    private static String dataFileFor(String email) {
        String sanitized = email.replaceAll("[^a-zA-Z0-9]", "_");
        return "data/edutech_data_" + sanitized + ".csv";
    }

    // CRUD: CREATE
    private static void addSubject() {
        System.out.print("Enter Subject Name: ");
        String name = scanner.nextLine().trim();
        if (name.isEmpty()) {
            System.out.println("[ERROR] Subject name cannot be empty.");
            return;
        }

        LocalDate examDate = null;
        while (examDate == null) {
            System.out.print("Enter Exam Date (yyyy-MM-dd): ");
            try {
                examDate = Validation.parseDate(scanner.nextLine());
            } catch (IllegalArgumentException e) {
                System.out.println("[ERROR] " + e.getMessage());
            }
        }

        Double mastery = null;
        while (mastery == null) {
            System.out.print("Enter Initial Mastery (1.0 - 10.0): ");
            try {
                mastery = Validation.parseMastery(scanner.nextLine());
            } catch (IllegalArgumentException e) {
                System.out.println("[ERROR] " + e.getMessage());
            }
        }

        Integer favorability = null;
        while (favorability == null) {
            System.out.print("Enter Favorability Index (1=Low, 2=Medium, 3=High): ");
            try {
                favorability = Validation.parseFavorability(scanner.nextLine());
            } catch (IllegalArgumentException e) {
                System.out.println("[ERROR] " + e.getMessage());
            }
        }

        int serial = topics.size() + 1;
        TopicModel newTopic = new TopicModel(serial, name, examDate, mastery, favorability);
        topics.add(newTopic);
        System.out.println("[SUCCESS] Added subject: " + name + " (S.No: " + serial + ")");
        FileManager.log("Added subject '" + name + "' for user " + currentUserEmail);
    }

    // CRUD: READ / SEARCH
    private static void searchSubject() {
        if (topics.isEmpty()) {
            System.out.println("[INFO] No subjects available to search.");
            return;
        }
        System.out.print("Enter Subject Name or Serial Number to search: ");
        String query = scanner.nextLine().trim().toLowerCase();

        boolean found = false;
        for (TopicModel t : topics) {
            if (String.valueOf(t.getSerialNumber()).equals(query) || t.getSubjectName().toLowerCase().contains(query)) {
                System.out.println("[MATCH] " + t.getSummary());
                found = true;
            }
        }
        if (!found) {
            System.out.println("[INFO] No matching subjects found for query: " + query);
        }
    }

    // CRUD: UPDATE
    private static void updateSubject() {
        if (topics.isEmpty()) {
            System.out.println("[INFO] No subjects available to update.");
            return;
        }
        menu.printTable(topics);
        System.out.print("Enter Serial Number of the subject to update: ");
        int serial;
        try {
            serial = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("[ERROR] Invalid serial number.");
            return;
        }

        TopicModel target = findBySerial(serial);
        if (target == null) {
            System.out.println("[ERROR] Subject not found.");
            return;
        }

        System.out.println("Updating " + target.getSubjectName() + " (Press Enter to keep existing value)");
        System.out.print("New Subject Name [" + target.getSubjectName() + "]: ");
        String newName = scanner.nextLine().trim();
        if (!newName.isEmpty()) {
            target.setSubjectName(newName);
        }

        System.out.print("New Exam Date [" + target.getExamDate() + "] (yyyy-MM-dd): ");
        String dateInput = scanner.nextLine().trim();
        if (!dateInput.isEmpty()) {
            try {
                target.setExamDate(Validation.parseDate(dateInput));
            } catch (IllegalArgumentException e) {
                System.out.println("[WARN] Keeping existing exam date. Reason: " + e.getMessage());
            }
        }

        System.out.print("New Initial Mastery [" + target.getInitialMastery() + "]: ");
        String masteryInput = scanner.nextLine().trim();
        if (!masteryInput.isEmpty()) {
            try {
                target.setInitialMastery(Validation.parseMastery(masteryInput));
            } catch (IllegalArgumentException e) {
                System.out.println("[WARN] Keeping existing mastery. Reason: " + e.getMessage());
            }
        }

        System.out.print("New Favorability [" + target.getFavorabilityIndex() + "]: ");
        String favInput = scanner.nextLine().trim();
        if (!favInput.isEmpty()) {
            try {
                target.setFavorabilityIndex(Validation.parseFavorability(favInput));
            } catch (IllegalArgumentException e) {
                System.out.println("[WARN] Keeping existing favorability. Reason: " + e.getMessage());
            }
        }

        System.out.println("[SUCCESS] Subject updated: " + target.getSummary());
        FileManager.log("Updated subject S.No " + serial + " for " + currentUserEmail);
    }

    // CRUD: UPDATE (LOG TEST SCORE)
    private static void logTestScore() {
        if (topics.isEmpty()) {
            System.out.println("[INFO] No subjects added yet.");
            return;
        }
        menu.printTable(topics);
        System.out.print("Enter Serial Number to log a new test score: ");
        int serial;
        try {
            serial = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("[ERROR] Invalid serial number.");
            return;
        }

        TopicModel target = findBySerial(serial);
        if (target == null) {
            System.out.println("[ERROR] Subject not found.");
            return;
        }

        System.out.print("Enter test percentage score (0 - 100): ");
        try {
            double score = Double.parseDouble(scanner.nextLine().trim());
            if (score < 0.0 || score > 100.0) {
                System.out.println("[ERROR] Test score must be between 0 and 100.");
                return;
            }
            target.addTestScore(score);
            System.out.println("[SUCCESS] Logged test score " + score + "% for " + target.getSubjectName());
            System.out.println("  Updated Effective Performance (Ep): " + String.format("%.2f", target.computeEp()));
            FileManager.log("Logged test score " + score + "% for subject " + target.getSubjectName());
        } catch (NumberFormatException e) {
            System.out.println("[ERROR] Invalid score entered.");
        }
    }

    // CRUD: DELETE
    private static void deleteSubject() {
        if (topics.isEmpty()) {
            System.out.println("[INFO] No subjects available to delete.");
            return;
        }
        menu.printTable(topics);
        System.out.print("Enter Serial Number of the subject to delete: ");
        int serial;
        try {
            serial = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("[ERROR] Invalid serial number.");
            return;
        }

        TopicModel target = findBySerial(serial);
        if (target == null) {
            System.out.println("[ERROR] Subject not found.");
            return;
        }

        topics.remove(target);
        reindexSerials();
        System.out.println("[SUCCESS] Removed subject: " + target.getSubjectName());
        FileManager.log("Deleted subject " + target.getSubjectName() + " for " + currentUserEmail);
    }

    private static TopicModel findBySerial(int serial) {
        for (TopicModel t : topics) {
            if (t.getSerialNumber() == serial) {
                return t;
            }
        }
        return null;
    }

    private static void reindexSerials() {
        for (int i = 0; i < topics.size(); i++) {
            topics.get(i).setSerialNumber(i + 1);
        }
    }

    // ENGINE: COMPUTE ALLOCATION
    private static void computeSchedule() {
        if (topics.isEmpty()) {
            System.out.println("[INFO] No subjects added yet. Please add a subject first.");
            return;
        }
        System.out.print("Total daily study hours available (current: " + totalDailyHours + " hrs), press Enter to keep: ");
        String input = scanner.nextLine().trim();
        if (!input.isEmpty()) {
            try {
                double hours = Double.parseDouble(input);
                if (hours <= 0.0 || hours > 24.0) {
                    System.out.println("[ERROR] Daily study hours must be between 0.5 and 24.0.");
                } else {
                    totalDailyHours = hours;
                }
            } catch (NumberFormatException e) {
                System.out.println("[WARN] Invalid number entered, keeping previous value.");
            }
        }

        SchedulerService engine = new SchedulerService(topics, totalDailyHours);
        LinkedHashMap<TopicModel, Double> allocation = engine.allocateHours();
        menu.printAllocation(allocation, totalDailyHours);
        FileManager.log("Computed schedule allocation for total daily hours: " + totalDailyHours);
    }

    private static void saveData() {
        try {
            topicRepo.save(dataFile, topics);
            FileManager.createBackup(new File(dataFile));
            System.out.println("[SUCCESS] Saved data to CSV: " + dataFile);
            FileManager.log("Saved data to CSV: " + dataFile);
        } catch (Exception e) {
            System.out.println("[ERROR] Saving data failed: " + e.getMessage());
            FileManager.log("Error saving CSV: " + e.getMessage());
        }
    }

    private static void loadData() {
        try {
            List<TopicModel> loaded = topicRepo.load(dataFile);
            topics.clear();
            topics.addAll(loaded);
            System.out.println("[SUCCESS] Loaded " + loaded.size() + " subject(s) from " + dataFile);
            FileManager.log("Loaded " + loaded.size() + " subject(s) from " + dataFile);
        } catch (Exception e) {
            System.out.println("[ERROR] Loading data failed: " + e.getMessage());
            FileManager.log("Error loading CSV: " + e.getMessage());
        }
    }
}
