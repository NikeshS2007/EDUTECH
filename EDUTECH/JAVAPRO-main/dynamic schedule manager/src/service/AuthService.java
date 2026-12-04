package service;

import repository.UserRepository;

/**
 * AuthService provides authentication business logic.
 */
public class AuthService {

    private final UserRepository userRepository;

    public AuthService() {
        this.userRepository = new UserRepository();
    }

    public boolean userExists(String email) {
        return userRepository.userExists(email);
    }

    public boolean signUp(String email, String password) {
        return userRepository.signUp(email, password);
    }

    public boolean login(String email, String password) {
        return userRepository.login(email, password);
    }
}
