import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../service/toast.service';

@Component({
  selector: 'app-toast-demo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-demo">
      <h3>Toast Notification Demo</h3>
      <div class="button-group">
        <button class="btn btn-success" (click)="showSuccess()">
          Show Success Toast
        </button>
        <button class="btn btn-warning" (click)="showWarning()">
          Show Warning Toast
        </button>
        <button class="btn btn-error" (click)="showError()">
          Show Error Toast
        </button>
        <button class="btn btn-info" (click)="showAll()">
          Show All Types
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-demo {
      padding: 20px;
      text-align: center;
    }
    
    .button-group {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 20px;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    
    .btn-success {
      background: #10b981;
      color: white;
    }
    
    .btn-warning {
      background: #f59e0b;
      color: white;
    }
    
    .btn-error {
      background: #ef4444;
      color: white;
    }
    
    .btn-info {
      background: #3b82f6;
      color: white;
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
  `]
})
export class ToastDemoComponent {
  constructor(private toastService: ToastService) {}

  showSuccess(): void {
    this.toastService.success(
      'Success!',
      'Your action was completed successfully.',
      4000
    );
  }

  showWarning(): void {
    this.toastService.warning(
      'Warning!',
      'Please check your input before proceeding.',
      5000
    );
  }

  showError(): void {
    this.toastService.error(
      'Error!',
      'Something went wrong. Please try again.',
      6000
    );
  }

  showAll(): void {
    this.toastService.success('Success!', 'Operation completed successfully.');
    setTimeout(() => {
      this.toastService.warning('Warning!', 'Please review your settings.');
    }, 1000);
    setTimeout(() => {
      this.toastService.error('Error!', 'Failed to process your request.');
    }, 2000);
  }
}
