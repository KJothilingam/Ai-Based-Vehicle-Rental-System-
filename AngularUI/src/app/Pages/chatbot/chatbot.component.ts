import { Component, signal, OnInit, OnDestroy, ViewChild, ElementRef, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatMessage, ChatService } from '../../service/chat.service';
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

    this.chat.sendMessage(this.messages()).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.addAssistantMessage(res.reply);
      },
      error: () => {
        this.isLoading.set(false);
        this.addAssistantMessage('Sorry, I encountered an issue. Please try again or contact support if the problem persists.');
      }
    });
  }

  private addUserMessage(content: string) {
    const updated = [...this.messages(), { role: 'user', content } as ChatMessage];
    this.messages.set(updated);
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
}



