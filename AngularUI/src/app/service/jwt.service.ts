import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export interface UserSession {
  userId: number;
  username: string;
  userRole: string;
  email: string;
  token: string;
  expiresAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class JwtService {
  private readonly TOKEN_KEY = 'elite_ride_token';
  private readonly USER_KEY = 'elite_ride_user';
  private readonly SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  private platformId = inject(PLATFORM_ID);

  private currentUserSubject = new BehaviorSubject<UserSession | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.initializeSession();
  }

  private initializeSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const token = this.getToken();
    const user = this.getUser();
    
    if (token && user && !this.isTokenExpired(token)) {
      this.currentUserSubject.next(user);
    } else {
      this.clearSession();
    }
  }

  // Store session data
  setSession(token: string, userData: any): void {
    if (!isPlatformBrowser(this.platformId)) {
      console.log('JWT Service - Not in browser, skipping session setup');
      return;
    }

    console.log('JWT Service - Setting session with data:', userData);
    console.log('JWT Service - Token:', token);

    const expiresAt = Date.now() + this.SESSION_TIMEOUT;
    
    const session: UserSession = {
      userId: userData.id || userData.userId,
      username: userData.username || userData.userName || userData.name,
      userRole: userData.role || userData.userRole,
      email: userData.email,
      token: token,
      expiresAt: expiresAt
    };

    console.log('JWT Service - Created session:', session);
    console.log('JWT Service - Expires at:', expiresAt, 'Current time:', Date.now());

    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(session));
    this.currentUserSubject.next(session);
    
    console.log('JWT Service - Session set successfully');
    console.log('JWT Service - Current user subject value:', this.currentUserSubject.value);
    
    // Verify the session was stored correctly
    const storedToken = localStorage.getItem(this.TOKEN_KEY);
    const storedUser = localStorage.getItem(this.USER_KEY);
    console.log('JWT Service - Verification - Stored token:', storedToken);
    console.log('JWT Service - Verification - Stored user:', storedUser);
  }

  // Get current token
  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Get current user
  getUser(): UserSession | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const userStr = localStorage.getItem(this.USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        console.error('Error parsing user data:', e);
        return null;
      }
    }
    return null;
  }

  // Get current user synchronously
  getCurrentUser(): UserSession | null {
    return this.currentUserSubject.value;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      console.log('JWT Service - Not in browser, returning false for authentication');
      return false;
    }

    const token = this.getToken();
    const user = this.getUser();
    
    console.log('JWT Service - isAuthenticated check:');
    console.log('JWT Service - Token exists:', !!token);
    console.log('JWT Service - User exists:', !!user);
    
    if (!token || !user) {
      console.log('JWT Service - No token or user, returning false');
      return false;
    }

    // For mock tokens, just check if user session exists and is not expired
    if (token.startsWith('mock-jwt-token-')) {
      const isExpired = user.expiresAt ? Date.now() > user.expiresAt : false;
      console.log('JWT Service - Mock token authentication check:', !isExpired);
      if (isExpired) {
        console.log('JWT Service - Mock token expired, clearing session');
        this.clearSession();
        return false;
      }
      console.log('JWT Service - Mock token authentication successful');
      return true;
    }

    // For real JWT tokens, use the existing logic
    if (this.isTokenExpired(token)) {
      console.log('JWT Service - Token expired, clearing session');
      this.clearSession();
      return false;
    }

    console.log('JWT Service - Authentication successful');
    return true;
  }

  // Check if token is expired
  private isTokenExpired(token: string): boolean {
    try {
      console.log('JWT Service - Checking token expiration for:', token);
      
      // Handle mock tokens (for development/testing)
      if (token.startsWith('mock-jwt-token-')) {
        const user = this.getUser();
        console.log('JWT Service - Mock token, user data:', user);
        
        if (user && user.expiresAt) {
          const isExpired = Date.now() > user.expiresAt;
          console.log('JWT Service - Mock token expiration check:', isExpired, 'Current time:', Date.now(), 'Expires at:', user.expiresAt);
          return isExpired;
        }
        console.log('JWT Service - Mock token valid (no expiration set)');
        return false; // Mock token is valid if user session exists
      }
      
      // Handle real JWT tokens
      const payload = this.decodeToken(token);
      if (!payload || !payload.exp) {
        console.log('JWT Service - Real JWT token invalid or no expiration');
        return true;
      }
      
      const currentTime = Date.now() / 1000;
      const isExpired = payload.exp < currentTime;
      console.log('JWT Service - Real JWT token expiration check:', isExpired);
      return isExpired;
    } catch (e) {
      console.log('JWT Service - Error checking token expiration:', e);
      // For mock tokens, don't consider them expired if user session exists
      if (token.startsWith('mock-jwt-token-')) {
        const user = this.getUser();
        const isExpired = !user || (user.expiresAt ? Date.now() > user.expiresAt : false);
        console.log('JWT Service - Mock token error fallback, expired:', isExpired);
        return isExpired;
      }
      return true;
    }
  }

  // Decode JWT token
  private decodeToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  }

  // Refresh session
  refreshSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const user = this.getUser();
    if (user) {
      const expiresAt = Date.now() + this.SESSION_TIMEOUT;
      user.expiresAt = expiresAt;
      
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
      this.currentUserSubject.next(user);
    }
  }

  // Clear session
  clearSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
  }

  // Logout
  logout(): void {
    this.clearSession();
  }

  // Get user role
  getUserRole(): string {
    const user = this.getCurrentUser();
    return user ? user.userRole : '';
  }

  // Get user ID
  getUserId(): number {
    const user = this.getCurrentUser();
    console.log('JWT Service - getUserId called, user:', user);
    console.log('JWT Service - getUserId returning:', user ? user.userId : 0);
    return user ? user.userId : 0;
  }

  // Get username
  getUsername(): string {
    const user = this.getCurrentUser();
    return user ? user.username : '';
  }

  // Get user email
  getUserEmail(): string {
    const user = this.getCurrentUser();
    return user ? user.email : '';
  }

  // Check if session is about to expire (within 5 minutes)
  isSessionExpiringSoon(): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
    return (user.expiresAt - Date.now()) < fiveMinutes;
  }

  // Auto-refresh session if needed
  autoRefreshSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (this.isSessionExpiringSoon() && this.isAuthenticated()) {
      this.refreshSession();
    }
  }

  // Set up auto-refresh interval
  setupAutoRefresh(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Check every minute
    setInterval(() => {
      this.autoRefreshSession();
    }, 60 * 1000);
  }
}
