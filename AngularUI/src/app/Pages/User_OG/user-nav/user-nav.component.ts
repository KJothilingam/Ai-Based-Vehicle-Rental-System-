import { Component, computed } from '@angular/core';
import { AuthService } from '../../../service/auth.service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-nav',
  standalone: true, 
  imports: [RouterLink],
  templateUrl: './user-nav.component.html',
  styleUrls: ['./user-nav.component.css']
})
export class UserNavComponent {
  isAuthenticated = computed(() => this.authService.isAuthenticated());
  userRole = computed(() => this.authService.getUserRole());

  constructor(private authService: AuthService, private router: Router) {}

  logout() {
    console.log("Current Role:", this.authService.getUserRole()); 
    console.log("Is Authenticated:", this.authService.isAuthenticated());
    this.authService.logout(); 
    this.router.navigate(['/']); 
  }
}


