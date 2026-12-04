/**
 * EDUTECH - Web Authentication Service
 * Provides client-side user registration, login, session persistence, and validation.
 */

class WebAuthService {
  constructor() {
    this.storageKeyUsers = 'edutech_users_db';
    this.storageKeySession = 'edutech_current_user';
    this.initDefaultUser();
  }

  initDefaultUser() {
    let users = this.getUsers();
    if (users.length === 0) {
      users = [
        { email: 'student@cit.edu.in', password: 'password123' },
        { email: 'kavinnt1@gmail.com', password: 'password123' }
      ];
      localStorage.setItem(this.storageKeyUsers, JSON.stringify(users));
    }

    if (!this.getCurrentUser()) {
      localStorage.setItem(this.storageKeySession, 'kavinnt1@gmail.com');
    }
  }

  getUsers() {
    try {
      const data = localStorage.getItem(this.storageKeyUsers);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  getCurrentUser() {
    return localStorage.getItem(this.storageKeySession) || null;
  }

  setCurrentUser(email) {
    localStorage.setItem(this.storageKeySession, email.toLowerCase());
  }

  logout() {
    localStorage.removeItem(this.storageKeySession);
  }

  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  isValidPassword(password) {
    return password && password.length >= 6;
  }

  login(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    const user = users.find(u => u.email === cleanEmail && u.password === password);
    if (user) {
      this.setCurrentUser(cleanEmail);
      return { success: true, email: cleanEmail };
    }
    return { success: false, message: 'Invalid email or password.' };
  }

  signUp(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    if (!this.isValidEmail(cleanEmail)) {
      return { success: false, message: 'Invalid email format. (e.g. student@domain.com)' };
    }
    if (!this.isValidPassword(password)) {
      return { success: false, message: 'Password too short. Minimum 6 characters required.' };
    }

    const users = this.getUsers();
    if (users.some(u => u.email === cleanEmail)) {
      return { success: false, message: 'An account with this email already exists. Please log in.' };
    }

    users.push({ email: cleanEmail, password });
    localStorage.setItem(this.storageKeyUsers, JSON.stringify(users));
    this.setCurrentUser(cleanEmail);
    return { success: true, email: cleanEmail };
  }
}

window.webAuth = new WebAuthService();
