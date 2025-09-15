import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequestBody {
  messages: ChatMessage[];
  context?: ChatContext;
}

export interface ChatContext {
  userId?: string;
  userRole?: string;
  currentPage?: string;
  userPreferences?: any;
  sessionInfo?: any;
}

export interface ChatResponseBody {
  reply: string;
  suggestions?: string[];
  actions?: ChatAction[];
}

export interface ChatAction {
  type: 'navigate' | 'show_info' | 'perform_action';
  target: string;
  label: string;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly baseUrl = 'http://localhost:8080/chat';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  sendMessage(messages: ChatMessage[], additionalContext?: Partial<ChatContext>): Observable<ChatResponseBody> {
    const context = this.buildContext(additionalContext);
    const body: ChatRequestBody = { messages, context };
    return this.http.post<ChatResponseBody>(`${this.baseUrl}/message`, body);
  }

  private buildContext(additionalContext?: Partial<ChatContext>): ChatContext {
    const userRole = this.authService.getUserRole();
    const userId = this.authService.getUserId().toString();
    const userName = this.authService.getUserName();

    return {
      userId: userId !== '0' ? userId : undefined,
      userRole: userRole || undefined,
      currentPage: this.getCurrentPage(),
      userPreferences: this.getUserPreferences(),
      sessionInfo: this.getSessionInfo(),
      ...additionalContext
    };
  }

  private getCurrentPage(): string {
    const path = window.location.pathname;
    const routeMap: { [key: string]: string } = {
      '/vehiclelist': 'Vehicle List',
      '/cart': 'Shopping Cart',
      '/orders': 'My Orders',
      '/history': 'Rental History',
      '/profile': 'User Profile',
      '/usergallery': 'Vehicle Gallery',
      '/admin': 'Admin Dashboard',
      '/addVehicle': 'Add Vehicle',
      '/rental': 'Rental Management',
      '/modify': 'Modify Vehicle',
      '/renters': 'User Management',
      '/home': 'Home Page',
      '/about': 'About Page',
      '/vehicle': 'Vehicle Information'
    };
    return routeMap[path] || 'Unknown Page';
  }

  private getUserPreferences(): any {
    // Get user preferences from localStorage or other sources
    const preferences = localStorage.getItem('userPreferences');
    return preferences ? JSON.parse(preferences) : {};
  }

  private getSessionInfo(): any {
    return {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      screenSize: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  }

  // Helper method to get vehicle information for context
  getVehicleContext(): Observable<any> {
    return this.http.get('http://localhost:8080/vehicles/list');
  }

  // Helper method to get user's rental history
  getUserRentalHistory(): Observable<any> {
    return this.http.get('http://localhost:8080/rentals/user-history');
  }

  // Helper method to get user's cart
  getUserCart(): Observable<any> {
    return this.http.get('http://localhost:8080/cart/user-cart');
  }
}



