import { Component } from '@angular/core';
import { UserNavComponent } from "../user-nav/user-nav.component";
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { RentalService } from '../../../service/rental.service';
import { AuthService } from '../../../service/auth.service';
import { ToastService } from '../../../service/toast.service';

@Component({
  selector: 'app-order-history',
  imports: [CommonModule,UserNavComponent],
  templateUrl: './order-history.component.html',
  styleUrl: './order-history.component.css'
})
export class OrderHistoryComponent {
  
  orders: any[] = [];
  constructor( private router: Router,private http: HttpClient, private rentalService: RentalService, private authService: AuthService, private toastService: ToastService) {}

  ngOnInit(): void {
    this.OrderHistory();
  }


  OrderHistory() {
    const userId = this.authService.getUserId(); // Get logged-in user ID
    console.log('Loading order history for user ID:', userId);
    console.log('Is authenticated:', this.authService.isAuthenticated());
    
    if (!userId || userId === 0) {
      console.error('Invalid user ID for history:', userId);
      this.toastService.error('Authentication Error', 'Please log in to view your order history.');
      this.router.navigate(['/login']);
      return; // Ensure user is logged in
    }
  
    console.log('Making API call to:', `http://localhost:8080/orders/history/${userId}`);
    this.rentalService.getUserHistory(userId).subscribe({
      next: (data) => {
        console.log('Order history loaded successfully:', data);
        this.orders = [...data].sort((a, b) => b.id - a.id); // Sort orders in descending order
        console.log('Sorted orders:', this.orders);
      },
      error: (error) => {
        console.error('Error loading order history:', error);
        this.toastService.error('Error', 'Failed to load your order history. Please try again.');
      }
    });
  }
  
}

 
  