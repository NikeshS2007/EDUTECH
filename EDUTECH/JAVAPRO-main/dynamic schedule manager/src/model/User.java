package model;

/**
 * User entity representing an authenticated student account.
 */
public class User extends AbstractEntity {

    private String email;
    private String hashedPassword;

    public User(String email, String hashedPassword) {
        super();
        this.email = email.toLowerCase();
        this.hashedPassword = hashedPassword;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email.toLowerCase();
    }

    public String getHashedPassword() {
        return hashedPassword;
    }

    public void setHashedPassword(String hashedPassword) {
        this.hashedPassword = hashedPassword;
    }

    @Override
    public String getSummary() {
        return "User Account: " + email;
    }
}
