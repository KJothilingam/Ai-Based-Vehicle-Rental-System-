import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  id: string;
  type: 'success' | 'warning' | 'error';
  title: string;
  message: string;
  duration?: number; // in milliseconds, default 5000
  showProgress?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  public toasts$ = this.toastsSubject.asObservable();

  private showToast(toast: Toast): void {
    const currentToasts = this.toastsSubject.value;
    const newToast = {
      ...toast,
      id: toast.id || this.generateId(),
      duration: toast.duration || 5000,
      showProgress: toast.showProgress !== false
    };
    
    this.toastsSubject.next([...currentToasts, newToast]);

    // Auto remove after duration
    if (newToast.duration > 0) {
      setTimeout(() => {
        this.removeToast(newToast.id);
      }, newToast.duration);
    }
  }

  success(title: string, message: string, duration?: number): void {
    this.showToast({
      id: this.generateId(),
      type: 'success',
      title,
      message,
      duration
    });
  }

  warning(title: string, message: string, duration?: number): void {
    this.showToast({
      id: this.generateId(),
      type: 'warning',
      title,
      message,
      duration
    });
  }

  error(title: string, message: string, duration?: number): void {
    this.showToast({
      id: this.generateId(),
      type: 'error',
      title,
      message,
      duration
    });
  }

  removeToast(id: string): void {
    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next(currentToasts.filter(toast => toast.id !== id));
  }

  clearAll(): void {
    this.toastsSubject.next([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
