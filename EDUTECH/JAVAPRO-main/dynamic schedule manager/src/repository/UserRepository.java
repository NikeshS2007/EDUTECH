package repository;

import model.User;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * UserRepository persists user accounts to data/edutech_users.csv.
 * Hashing via SHA-256 for basic security requirements.
 */
public class UserRepository {

    private static final String USERS_FILE = "data/edutech_users.csv";
    private final Map<String, User> users = new LinkedHashMap<>();

    public UserRepository() {
        loadUsers();
    }

    public boolean userExists(String email) {
        return users.containsKey(email.toLowerCase());
    }

    public boolean signUp(String email, String rawPassword) {
        String key = email.toLowerCase();
        if (users.containsKey(key)) {
            return false;
        }
        String hashed = hashPassword(rawPassword);
        User user = new User(key, hashed);
        users.put(key, user);
        saveUsers();
        return true;
    }

    public boolean login(String email, String rawPassword) {
        User user = users.get(email.toLowerCase());
        if (user == null) {
            return false;
        }
        return user.getHashedPassword().equals(hashPassword(rawPassword));
    }

    private void loadUsers() {
        File file = new File(USERS_FILE);
        if (!file.exists()) {
            return;
        }
        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line = reader.readLine(); // skip header
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }
                String[] parts = line.split(",", 2);
                if (parts.length == 2) {
                    users.put(parts[0].toLowerCase(), new User(parts[0].toLowerCase(), parts[1]));
                }
            }
        } catch (IOException e) {
            System.err.println("Warning: could not load user accounts (" + e.getMessage() + ")");
        }
    }

    private void saveUsers() {
        File file = new File(USERS_FILE);
        File parent = file.getParentFile();
        if (parent != null && !parent.exists()) {
            parent.mkdirs();
        }

        try (BufferedWriter writer = new BufferedWriter(new FileWriter(file))) {
            writer.write("Email,HashedPassword");
            writer.newLine();
            for (Map.Entry<String, User> entry : users.entrySet()) {
                writer.write(entry.getKey() + "," + entry.getValue().getHashedPassword());
                writer.newLine();
            }
        } catch (IOException e) {
            System.err.println("Warning: could not save user accounts (" + e.getMessage() + ")");
        }
    }

    public String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}
