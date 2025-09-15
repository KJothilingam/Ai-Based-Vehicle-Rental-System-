import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { JwtService, UserSession } from './jwt.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private jwtService: JwtService
  ) {
    // Initialize authentication state
    this.isAuthenticatedSubject.next(this.jwtService.isAuthenticated());
    
    // Subscribe to JWT service changes
    this.jwtService.currentUser$.subscribe(user => {
      this.isAuthenticatedSubject.next(!!user);
    });

    // Setup auto-refresh
    this.jwtService.setupAutoRefresh();
  }

  // Login with existing backend format
  loginWithExistingFormat(email: string, password: string): Observable<any> {
    console.log('AuthService - loginWithExistingFormat called with:', { email, password });
    
    return this.http.post<{ authenticated: boolean, role: string, userName: string, userId: number, token?: string }>(
      'http://localhost:8080/login',
      null,
      { params: { email, password } }
    ).pipe(
      map((response: any) => {
        console.log('AuthService - Login response received:', response);
        
        if (response.authenticated) {
          console.log('AuthService - Login successful, setting session');
          
          // Create a mock token if none provided
          const token = response.token || 'mock-jwt-token-' + Date.now();
          
          // Set session with user data
          this.jwtService.setSession(token, {
            userId: response.userId,
            username: response.userName,
            userRole: response.role,
            email: email
          });
          
          console.log('AuthService - Session set, returning response');
          return response;
        }
        console.log('AuthService - Login failed, throwing error');
        throw new Error('Login failed');
      })
    );
  }

  // Login
  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, { username, password })
      .pipe(
        map((response: any) => {
          if (response.token) {
            this.jwtService.setSession(response.token, response.user);
            return response;
          }
          throw new Error('Login failed');
        })
      );
  }

  // Register
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, userData);
  }

  // Logout
  logout(): void {
    this.jwtService.logout();
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.jwtService.isAuthenticated();
  }

  // Get current user
  getCurrentUser(): UserSession | null {
    return this.jwtService.getCurrentUser();
  }

  // Get user role
  getUserRole(): string {
    return this.jwtService.getUserRole();
  }

  // Get user ID
  getUserId(): number {
    return this.jwtService.getUserId();
  }

  // Get username
  getUserName(): string {
    return this.jwtService.getUsername();
  }

  // Get user email
  getUserEmail(): string {
    return this.jwtService.getUserEmail();
  }

  // Get token
  getToken(): string | null {
    return this.jwtService.getToken();
  }

  // Refresh token
  refreshToken(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/refresh`, {})
      .pipe(
        map((response: any) => {
          if (response.token) {
            this.jwtService.setSession(response.token, response.user);
            return response;
          }
          throw new Error('Token refresh failed');
        })
      );
  }

  // Check if session is expiring soon
  isSessionExpiringSoon(): boolean {
    return this.jwtService.isSessionExpiringSoon();
  }

  // Auto refresh session
  autoRefreshSession(): void {
    this.jwtService.autoRefreshSession();
  }

  // Get authentication headers
  getAuthHeaders(): { [key: string]: string } {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  // Validate token
  validateToken(): Observable<boolean> {
    return this.http.get(`${this.apiUrl}/auth/validate`)
      .pipe(
        map(() => true),
        map(() => false)
      );
  }
}
