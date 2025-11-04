import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isLoggedIn = authService.isLoggedIn();
  const requiredRole = route.data['role'];

  if (!isLoggedIn) {
    router.navigate(['/login']);
    return false;
  }

  if (requiredRole) {
    const hasPermission = authService.validateUserPermissions(requiredRole);
    if (!hasPermission) {
      router.navigate(['/unauthorized']);
      return false;
    }
  }

  return true;
};