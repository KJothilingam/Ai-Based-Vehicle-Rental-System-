import { Component, OnInit, OnDestroy } from '@angular/core';
import { UserNavComponent } from "../user-nav/user-nav.component";
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../service/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user',
  imports: [RouterLink, UserNavComponent, ],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css'
})
export class UserComponent implements OnInit, OnDestroy {
  userName: string = 'Guest';
  private authSubscription?: Subscription;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // Get initial user name
    this.updateUserName();
    
    // Subscribe to authentication changes
    this.authSubscription = this.authService.isAuthenticated$.subscribe(isAuthenticated => {
      this.updateUserName();
    });
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  private updateUserName(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.username) {
      this.userName = currentUser.username;
    } else {
      this.userName = 'Guest';
    }
  }
}
