package util;

import java.io.BufferedWriter;
import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;

/**
 * FileManager handles application activity logging and automatic backups.
 */
public class FileManager {

    private static final String LOG_FILE = "data/logs.txt";
    private static final String BACKUP_FILE = "data/backup.txt";

    public static void log(String message) {
        File file = new File(LOG_FILE);
        File parent = file.getParentFile();
        if (parent != null && !parent.exists()) {
            parent.mkdirs();
        }

        try (BufferedWriter writer = new BufferedWriter(new FileWriter(file, true))) {
            writer.write("[" + LocalDateTime.now() + "] " + message);
            writer.newLine();
        } catch (IOException e) {
            System.err.println("Logging failed: " + e.getMessage());
        }
    }

    public static void createBackup(File sourceCsv) {
        if (!sourceCsv.exists()) return;
        File backup = new File(BACKUP_FILE);
        File parent = backup.getParentFile();
        if (parent != null && !parent.exists()) {
            parent.mkdirs();
        }

        try {
            Files.copy(sourceCsv.toPath(), backup.toPath(), StandardCopyOption.REPLACE_EXISTING);
            log("Backup created successfully for: " + sourceCsv.getName());
        } catch (IOException e) {
            log("Backup failed: " + e.getMessage());
        }
    }
}
