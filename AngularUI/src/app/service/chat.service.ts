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
  type: 'navigate' | 'show_info' | 'perform_action' | 'filter' | 'search';
  target: string;
  label: string;
  description?: string;
  parameters?: any;
}

export interface FilterOptions {
  type?: 'BIKE' | 'CAR';
  budget?: { min: number; max: number };
  brand?: string;
  availability?: boolean;
  priceRange?: { min: number; max: number };
  features?: string[];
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

  // Enhanced filtering and navigation methods
  filterVehicles(filters: FilterOptions): Observable<any> {
    return this.http.post('http://localhost:8080/vehicles/filter', filters);
  }

  searchVehicles(query: string): Observable<any> {
    return this.http.get(`http://localhost:8080/vehicles/search-text?q=${encodeURIComponent(query)}`);
  }

  getVehicleRecommendations(userId: number, preferences?: any): Observable<any> {
    return this.http.post(`http://localhost:8080/vehicles/recommendations/${userId}`, preferences);
  }

  // Smart navigation helper
  navigateToPage(page: string, params?: any): void {
    const routeMap: { [key: string]: string } = {
      'vehicle list': '/vehiclelist',
      'vehicles': '/vehiclelist',
      'browse vehicles': '/vehiclelist',
      'cart': '/cart',
      'shopping cart': '/cart',
      'orders': '/orders',
      'my orders': '/orders',
      'rental history': '/history',
      'history': '/history',
      'profile': '/profile',
      'user profile': '/profile',
      'gallery': '/usergallery',
      'vehicle gallery': '/usergallery',
      'admin': '/admin',
      'admin dashboard': '/admin',
      'add vehicle': '/addVehicle',
      'rental management': '/rental',
      'user management': '/renters',
      'home': '/home',
      'about': '/about'
    };

    const route = routeMap[page.toLowerCase()];
    if (route) {
      window.location.href = route;
    }
  }

  // Parse user intent for filtering
  parseFilterIntent(message: string): FilterOptions {
    const filters: FilterOptions = {};
    const lowerMessage = message.toLowerCase();

    // Parse vehicle type
    if (lowerMessage.includes('bike') || lowerMessage.includes('motorcycle')) {
      filters.type = 'BIKE';
    } else if (lowerMessage.includes('car') || lowerMessage.includes('automobile')) {
      filters.type = 'CAR';
    }

    // Parse budget
    const budgetMatch = lowerMessage.match(/(\d+)\s*-\s*(\d+)|under\s*(\d+)|below\s*(\d+)|upto\s*(\d+)|max\s*(\d+)/);
    if (budgetMatch) {
      if (budgetMatch[1] && budgetMatch[2]) {
        filters.budget = { min: parseInt(budgetMatch[1]), max: parseInt(budgetMatch[2]) };
      } else {
        const maxBudget = parseInt(budgetMatch[3] || budgetMatch[4] || budgetMatch[5] || budgetMatch[6]);
        filters.budget = { min: 0, max: maxBudget };
      }
    }

    // Parse brand
    const brands = ['honda', 'toyota', 'suzuki', 'yamaha', 'bajaj', 'tvs', 'hero', 'royal enfield', 'ktm', 'ducati'];
    for (const brand of brands) {
      if (lowerMessage.includes(brand)) {
        filters.brand = brand;
        break;
      }
    }

    // Parse availability
    if (lowerMessage.includes('available') || lowerMessage.includes('in stock')) {
      filters.availability = true;
    }

    return filters;
  }

  // Generate smart suggestions based on context
  generateSmartSuggestions(context: ChatContext): string[] {
    const suggestions: string[] = [];
    
    if (context.userRole === 'RENTER') {
      suggestions.push(
        'Show me available bikes under ₹2000',
        'Find cars for family trip',
        'What vehicles are in my cart?',
        'Show my rental history',
        'Recommend vehicles for weekend trip'
      );
    } else if (context.userRole === 'ADMIN') {
      suggestions.push(
        'Show all pending rentals',
        'Add new vehicle to inventory',
        'View user management',
        'Check vehicle maintenance schedule',
        'Generate rental reports'
      );
    } else {
      suggestions.push(
        'Browse available vehicles',
        'Show me bike options',
        'Find cars under ₹3000',
        'How to register?',
        'What are your rental policies?'
      );
    }

    return suggestions;
  }
}



