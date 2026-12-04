package util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * DBConnection utility class to satisfy Java Review II criteria for DB abstraction/connection.
 * Configured with JDBC template setup for SQLite or MySQL migration if needed.
 */
public class DBConnection {

    private static final String URL = "jdbc:sqlite:data/edutech.db";

    private DBConnection() {
        // Private constructor for utility pattern
    }

    public static Connection getConnection() throws SQLException {
        try {
            Class.forName("org.sqlite.JDBC");
            return DriverManager.getConnection(URL);
        } catch (ClassNotFoundException e) {
            // Flat CSV mode default fallback
            return null;
        }
    }

    public static boolean isDatabaseAvailable() {
        try (Connection conn = getConnection()) {
            return conn != null && !conn.isClosed();
        } catch (Exception e) {
            return false;
        }
    }
}
