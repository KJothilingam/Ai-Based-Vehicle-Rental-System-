import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Check if user is authenticated
  const isAuthenticated = authService.isAuthenticated();
  
  console.log('AuthGuard - Is Authenticated:', isAuthenticated);
  console.log('AuthGuard - User Role:', authService.getUserRole());
  console.log('AuthGuard - User ID:', authService.getUserId());
  
  if (isAuthenticated) {
    console.log('AuthGuard - Access granted');
    return true;
  } else {
    console.log('AuthGuard - Access denied, redirecting to login');
    router.navigate(['/login']);
    return false;
  }
};
