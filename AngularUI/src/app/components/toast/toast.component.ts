import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Toast } from '../../service/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit, OnDestroy {
  @Input() toast!: Toast;
  
  progress = 100;
  private progressInterval: any;

  ngOnInit(): void {
    if (this.toast.showProgress && this.toast.duration && this.toast.duration > 0) {
      this.startProgressAnimation();
    }
  }

  ngOnDestroy(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
  }

  private startProgressAnimation(): void {
    const duration = this.toast.duration || 5000;
    const interval = 50; // Update every 50ms for smooth animation
    const decrement = (interval / duration) * 100;
    
    this.progressInterval = setInterval(() => {
      this.progress -= decrement;
      if (this.progress <= 0) {
        this.progress = 0;
        clearInterval(this.progressInterval);
      }
    }, interval);
  }

  getIcon(): string {
    switch (this.toast.type) {
      case 'success': return '✓';
      case 'warning': return '⚠';
      case 'error': return '✕';
      default: return 'ℹ';
    }
  }
}
