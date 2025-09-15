import { Component, signal, OnInit, OnDestroy, ViewChild, ElementRef, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatMessage, ChatService, FilterOptions } from '../../service/chat.service';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css'
})
export class ChatbotComponent implements OnInit, OnDestroy {
  @ViewChild('messageInput') messageInput!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('messagesContainer') messagesContainer!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);

  isOpen = signal(false);
  inputText = signal('');
  messages = signal<ChatMessage[]>([]);
  isLoading = signal(false);
  isTyping = signal(false);
  userRole = signal<string>('');
  isListening = signal(false);
  conversationMemory = signal<Map<string, any>>(new Map());

  private typingTimer: any;
  private recognition: any;

  constructor(
    private chat: ChatService, 
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.initializeChat();
    this.checkUserRole();
    this.loadConversationMemory();
    
    // Initialize speech recognition only in browser
    if (isPlatformBrowser(this.platformId)) {
      this.initializeSpeechRecognition();
    }
  }

  ngOnDestroy() {
    if (this.typingTimer) {
      clearTimeout(this.typingTimer);
    }
  }

  private initializeSpeechRecognition() {
    // Only initialize if we're in a browser environment
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Check if Web Speech API is available
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        this.inputText.set(transcript);
        this.isListening.set(false);
        this.send();
      };

      this.recognition.onerror = () => {
        this.isListening.set(false);
      };
    }
  }

  private initializeChat() {
    const welcomeMessage = {
      role: 'assistant' as const,
      content: this.getWelcomeMessage()
    };
    this.messages.set([welcomeMessage]);
  }

  private getWelcomeMessage(): string {
    const hour = new Date().getHours();
    let greeting = '';
    
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';
    else greeting = 'Good evening';

    return `${greeting}! 👋 I'm your AI assistant. I can help you with:\n\n` +
           `• 🚗 Vehicle rentals and bookings\n` +
           `• 🧠 General questions and conversations\n` +
           `• 🧭 Website navigation\n` +
           `• 📱 Voice commands\n\n` +
           `Ask me anything - I'm here to help!`;
  }

  private checkUserRole() {
    const role = this.authService.getUserRole();
    this.userRole.set(role || '');
  }

  private loadConversationMemory() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const saved = localStorage.getItem('chatbotMemory');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const memory = new Map<string, any>(parsed);
        this.conversationMemory.set(memory);
      } catch (e) {
        console.warn('Failed to load conversation memory');
      }
    }
  }

  private saveConversationMemory() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      const memory = this.conversationMemory();
      const serialized = JSON.stringify(Array.from(memory.entries()));
      localStorage.setItem('chatbotMemory', serialized);
    } catch (e) {
      console.warn('Failed to save conversation memory');
    }
  }

  toggle() {
    this.isOpen.set(!this.isOpen());
    if (this.isOpen()) {
      this.checkUserRole();
      setTimeout(() => {
        this.focusInput();
      }, 100);
    }
  }

  send() {
    const text = this.inputText().trim();
    if (!text || this.isLoading()) return;

    this.addUserMessage(text);
    this.inputText.set('');
    this.isLoading.set(true);
    this.simulateTyping();

    // Save to conversation memory
    const memory = this.conversationMemory();
    memory.set(`user_${Date.now()}`, { message: text, timestamp: new Date() });
    this.conversationMemory.set(memory);
    this.saveConversationMemory();

    // Use enhanced processing with filtering and navigation
    this.processEnhancedMessage(text).finally(() => {
      this.isLoading.set(false);
    });
  }

  addUserMessage(content: string) {
    const updated = [...this.messages(), { role: 'user', content } as ChatMessage];
    this.messages.set(updated);
  }

  handleFilterClick(message: string) {
    this.addUserMessage(message);
    this.isLoading.set(true);
    this.simulateTyping();
    
    // Process the filter message
    this.processEnhancedMessage(message).finally(() => {
      this.isLoading.set(false);
    });
  }

  private addAssistantMessage(content: string) {
    const updated = [...this.messages(), { role: 'assistant', content } as ChatMessage];
    this.messages.set(updated);
    this.scrollToBottom();
  }

  private simulateTyping() {
    this.isTyping.set(true);
    this.typingTimer = setTimeout(() => {
      this.isTyping.set(false);
    }, 1000);
  }

  private scrollToBottom() {
    setTimeout(() => {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  handleQuickAction(action: string, route?: string) {
    if (route) {
      // Navigate to the route
      this.router.navigate([route]);
      
      // Add user message about navigation
      const actionText = action.replace('_', ' ').replace(/_/g, ' ');
      this.addUserMessage(`I want to go to ${actionText}`);
      
      // Add immediate AI response about navigation
      setTimeout(() => {
        this.addAssistantMessage(`Perfect! I've navigated you to the ${actionText} page. You can now browse and interact with the content there.`);
      }, 500);
    } else {
      this.addUserMessage(`Tell me about ${action.replace('_', ' ')}`);
      
      this.isLoading.set(true);
      this.simulateTyping();

      this.chat.sendMessage(this.messages()).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          this.addAssistantMessage(res.reply);
        },
        error: () => {
          this.isLoading.set(false);
          this.addAssistantMessage('Sorry, I encountered an issue. Please try again.');
        }
      });
    }
  }

  startVoiceInput() {
    if (!isPlatformBrowser(this.platformId)) {
      this.addAssistantMessage("Voice input is not available in this environment. Please type your message.");
      return;
    }

    if (this.recognition) {
      this.isListening.set(true);
      this.recognition.start();
    } else {
      this.addAssistantMessage("Voice input is not supported in your browser. Please type your message.");
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  onInputFocus() {
    // Focus handling if needed
  }

  onInputBlur() {
    // Blur handling if needed
  }

  focusInput() {
    if (this.messageInput) {
      this.messageInput.nativeElement.focus();
    }
  }

  formatMessage(content: string): string {
    // Convert line breaks to <br> tags and preserve formatting
    return content
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
  }

  // Enhanced AI processing with filtering and navigation
  private async processEnhancedMessage(message: string): Promise<void> {
    const lowerMessage = message.toLowerCase();
    
    // Check for navigation intent
    if (this.isNavigationIntent(lowerMessage)) {
      this.handleNavigationIntent(message);
      return;
    }

    // Check for filtering intent
    if (this.isFilterIntent(lowerMessage)) {
      await this.handleFilterIntent(message);
      return;
    }

    // Check for search intent
    if (this.isSearchIntent(lowerMessage)) {
      await this.handleSearchIntent(message);
      return;
    }

    // Default AI processing
    await this.processWithAI(message);
  }

  private isNavigationIntent(message: string): boolean {
    const navigationKeywords = [
      'go to', 'navigate to', 'show me', 'take me to', 'open',
      'vehicle list', 'cart', 'orders', 'history', 'profile',
      'admin', 'dashboard', 'gallery', 'home', 'about'
    ];
    return navigationKeywords.some(keyword => message.includes(keyword));
  }

  private isFilterIntent(message: string): boolean {
    const filterKeywords = [
      'bike', 'car', 'under', 'below', 'upto', 'max', 'budget',
      'honda', 'toyota', 'suzuki', 'yamaha', 'available', 'in stock',
      'price', 'cost', 'rental', 'filter', 'find'
    ];
    return filterKeywords.some(keyword => message.includes(keyword));
  }

  private isSearchIntent(message: string): boolean {
    const searchKeywords = [
      'search', 'look for', 'find', 'recommend', 'suggest',
      'what', 'which', 'how much', 'show me'
    ];
    return searchKeywords.some(keyword => message.includes(keyword));
  }

  private handleNavigationIntent(message: string): void {
    const pageMap: { [key: string]: string } = {
      'vehicle list': '/vehiclelist',
      'vehicles': '/vehiclelist',
      'browse': '/vehiclelist',
      'cart': '/cart',
      'shopping cart': '/cart',
      'orders': '/orders',
      'my orders': '/orders',
      'history': '/history',
      'rental history': '/history',
      'profile': '/profile',
      'gallery': '/usergallery',
      'admin': '/admin',
      'dashboard': '/admin',
      'home': '/home',
      'about': '/about'
    };

    for (const [keyword, route] of Object.entries(pageMap)) {
      if (message.includes(keyword)) {
        this.addAssistantMessage(`Taking you to ${keyword}...`);
        setTimeout(() => {
          this.router.navigate([route]);
        }, 1000);
        return;
      }
    }

    this.addAssistantMessage('I can help you navigate to: Vehicle List, Cart, Orders, History, Profile, or Gallery. Where would you like to go?');
  }

  private async handleFilterIntent(message: string): Promise<void> {
    const filters = this.chat.parseFilterIntent(message);
    
    if (Object.keys(filters).length > 0) {
      this.addAssistantMessage('Let me find vehicles matching your criteria...');
      
      try {
        const filteredVehicles = await this.chat.filterVehicles(filters).toPromise();
        
        if (filteredVehicles && filteredVehicles.length > 0) {
          let response = `Found ${filteredVehicles.length} vehicles matching your criteria:\n\n`;
          filteredVehicles.slice(0, 5).forEach((vehicle: any, index: number) => {
            response += `${index + 1}. ${vehicle.name} (${vehicle.type}) - ₹${vehicle.rentalPrice}/day\n`;
          });
          
          if (filteredVehicles.length > 5) {
            response += `\n... and ${filteredVehicles.length - 5} more vehicles.`;
          }
          
          response += '\n\nWould you like me to take you to the vehicle list to see all options?';
          this.addAssistantMessage(response);
        } else {
          this.addAssistantMessage('No vehicles found matching your criteria. Let me show you all available vehicles instead.');
          setTimeout(() => {
            this.router.navigate(['/vehiclelist']);
          }, 1500);
        }
      } catch (error) {
        this.addAssistantMessage('I found some vehicles that might interest you. Let me take you to the vehicle list to browse them.');
        setTimeout(() => {
          this.router.navigate(['/vehiclelist']);
        }, 1500);
      }
    } else {
      this.addAssistantMessage('I can help you filter vehicles by type (bike/car), budget, brand, or availability. What are you looking for?');
    }
  }

  private async handleSearchIntent(message: string): Promise<void> {
    this.addAssistantMessage('Let me search for that information...');
    
    try {
      const searchResults = await this.chat.searchVehicles(message).toPromise();
      
      if (searchResults && searchResults.length > 0) {
        let response = `Here's what I found:\n\n`;
        searchResults.slice(0, 3).forEach((result: any, index: number) => {
          response += `${index + 1}. ${result.name} - ₹${result.rentalPrice}/day\n`;
        });
        this.addAssistantMessage(response);
      } else {
        this.addAssistantMessage('Let me help you find what you\'re looking for. Would you like to browse our vehicle collection?');
      }
    } catch (error) {
      this.addAssistantMessage('I can help you find vehicles, check prices, or answer questions about our services. What would you like to know?');
    }
  }

  private async processWithAI(message: string): Promise<void> {
    // Enhanced AI processing with better context
    const currentMessages = this.messages();
    const enhancedContext = {
      userRole: this.userRole(),
      currentPage: this.getCurrentPageName(),
      hasActiveRentals: await this.checkActiveRentals(),
      cartItems: await this.getCartItems()
    };

    try {
      const response = await this.chat.sendMessage(currentMessages, enhancedContext).toPromise();
      
      if (response) {
        this.addAssistantMessage(response.reply);
        
        // Handle suggested actions
        if (response.actions && response.actions.length > 0) {
          response.actions.forEach((action: any) => {
            if (action.type === 'navigate') {
              setTimeout(() => {
                this.router.navigate([action.target]);
              }, 2000);
            }
          });
        }
      }
    } catch (error) {
      this.addAssistantMessage('I\'m here to help! You can ask me about vehicles, navigate to different pages, or get assistance with your rentals.');
    }
  }

  private getCurrentPageName(): string {
    const path = this.router.url;
    const pageMap: { [key: string]: string } = {
      '/vehiclelist': 'Vehicle List',
      '/cart': 'Shopping Cart',
      '/orders': 'My Orders',
      '/history': 'Rental History',
      '/profile': 'User Profile',
      '/usergallery': 'Vehicle Gallery',
      '/admin': 'Admin Dashboard'
    };
    return pageMap[path] || 'Unknown Page';
  }

  private async checkActiveRentals(): Promise<boolean> {
    try {
      const userId = this.authService.getUserId();
      if (userId && userId > 0) {
        // Check if user has active rentals
        return false; // Placeholder - implement actual check
      }
    } catch (error) {
      console.error('Error checking active rentals:', error);
    }
    return false;
  }

  private async getCartItems(): Promise<number> {
    try {
      const userId = this.authService.getUserId();
      if (userId && userId > 0) {
        // Get cart item count
        return 0; // Placeholder - implement actual check
      }
    } catch (error) {
      console.error('Error getting cart items:', error);
    }
    return 0;
  }
}



