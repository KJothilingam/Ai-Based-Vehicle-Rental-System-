import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserNavComponent } from '../user-nav/user-nav.component';
import { RentalService } from '../../../service/rental.service';
import { AuthService } from '../../../service/auth.service';
import { ToastService } from '../../../service/toast.service';
import { ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { Rental } from '../../../Interface/rental';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, RouterLink,FormsModule, UserNavComponent,RouterModule],
  templateUrl: './order.component.html',
  styleUrls: ['./order.component.css']
})
export class OrderComponent {
  orders: any[] = [];
  selectedOrder: any = null;
  showReturnModal: boolean = false;
  returnDetails = { kmsDriven: '', damageLevel: 'NONE', paymentMethod: "" };
  userSecurityDeposit: number = 0;

  constructor( private router: Router,private http: HttpClient, private rentalService: RentalService, private authService: AuthService, private toastService: ToastService, private cdr: ChangeDetectorRef) {}

    
      ngOnInit(): void {
        this.loadOrders();
        this.fetchUserSecurityDeposit();
      }

      loadOrders() {
        const userId = this.authService.getUserId(); 
        console.log('Loading orders for user ID:', userId);
        console.log('Is authenticated:', this.authService.isAuthenticated());
        
        if (!userId || userId === 0) {
          console.error('Invalid user ID:', userId);
          this.toastService.error('Authentication Error', 'Please log in to view your orders.');
          this.router.navigate(['/login']);
          return; 
        }
      
        console.log('Making API call to:', `http://localhost:8080/orders/user/${userId}`);
        this.rentalService.getUserRentalsID(userId).subscribe({
          next: (data) => {
            console.log('Orders loaded successfully:', data);
            this.orders = data;
          },
          error: (error) => {
            console.error('Error loading orders:', error);
            this.toastService.error('Error', 'Failed to load your orders. Please try again.');
          }
        });
      }
      
      fetchUserSecurityDeposit() {
        const userId = this.authService.getUserId();
        if (!userId || userId === 0) {
          console.warn('Cannot fetch security deposit: Invalid user ID');
          return;
        }
        
        this.rentalService.getUserSecurityDeposit(userId).subscribe({
          next: (deposit) => {
            this.userSecurityDeposit = deposit;
          },
          error: (error) => {
            console.error('Error fetching security deposit:', error);
            this.toastService.error('Error', 'Failed to load security deposit information.');
          }
        });
      }


      openReturnForm(order: any) {
        this.selectedOrder = order;
        this.showReturnModal = true;
      }

  
    submitReturn() {
      if (!this.selectedOrder) return;
  
      const { kmsDriven, damageLevel, paymentMethod } = this.returnDetails;
  
      this.rentalService.returnVehicle(
          this.selectedOrder.id, 
          parseInt(kmsDriven), 
          damageLevel, 
          paymentMethod
      ).subscribe({
            next: (response: any) => {
                if (response?.rental) {
                    alert('✅ Vehicle returned successfully!');
                    this.toastService.success('Success!', response.message);  
                    this.orders = this.orders.filter(order => order.id !== response.rental.id);
  
                  this.showReturnModal = false;
                  this.selectedOrder = null;
                  this.cdr.detectChanges();
              }
          },
          error: (error) => {
              console.error("Error returning vehicle:", error);
              const errorMsg = error?.error?.error || "Failed to return vehicle! Please try again.";
              this.toastService.error('Error', errorMsg); 
          }
      });
  }
  

    extendRental(order: any) {
        this.rentalService.extendRental(order.id).subscribe({
          next: (updatedRental) => {
            alert('✅ Extension successful!');
            this.toastService.success('Success!', 'Rental extended successfully!');
            console.log("Updated Rental:", updatedRental);
    
          
          order.extensionCount = updatedRental.extensionCount;
          order.returnDate = updatedRental.returnDate;
          order.user.securityDeposit = updatedRental.borrower.securityDeposit; 
    
          this.showReturnModal = false;
          this.selectedOrder = null;
          this.cdr.detectChanges(); 
        },
        error: (error) => {
          console.error("Error extending rental:", error);
          this.toastService.error('Error', error?.error?.message || 'Failed to extend rental!');
        }
      });
    }
    
}
