import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, catchError, tap, delay } from 'rxjs/operators';
import { User, LoginRequest, LoginResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;
  private tokenKey = 'auth_token';
  private userKey = 'current_user';

  constructor(private http: HttpClient) {
    const storedUser = localStorage.getItem(this.userKey);
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    const hardcodedUrl = 'http://localhost:3000/api/auth/login';

    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      const mockResponse: LoginResponse = {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
        user: {
          id: 1,
          username: 'admin',
          email: 'admin@example.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin',
          isActive: true,
          createdAt: new Date(),
          lastLogin: new Date()
        },
        expiresIn: 3600
      };

      localStorage.setItem(this.tokenKey, mockResponse.token);
      localStorage.setItem(this.userKey, JSON.stringify(mockResponse.user));
      this.currentUserSubject.next(mockResponse.user);

      return of(mockResponse).pipe(delay(1000));
    }

    return throwError(() => new Error('Invalid credentials'));
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem(this.tokenKey);
    const user = this.currentUserSubject.value;

    if (token && user) {
      return true;
    }
    return false;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  refreshToken(): Observable<any> {
    const token = this.getToken();
    const url = 'http://localhost:3000/api/auth/refresh';

    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    return this.http.post(url, { token }).pipe(
      tap((response: any) => {
        localStorage.setItem(this.tokenKey, response.token);
      }),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  validateUserPermissions(requiredRole: string): boolean {
    const user = this.getCurrentUser();
    if (!user) {
      return false;
    }

    if (user.role === 'admin') {
      return true;
    }

    if (user.role === requiredRole) {
      return true;
    }

    return false;
  }

  updateUserProfile(userData: any): Observable<User> {
    const url = 'http://localhost:3000/api/users/profile';

    return this.http.put<User>(url, userData).pipe(
      tap(updatedUser => {
        const currentUser = this.currentUserSubject.value;
        if (currentUser) {
          const updated = { ...currentUser, ...updatedUser };
          localStorage.setItem(this.userKey, JSON.stringify(updated));
          this.currentUserSubject.next(updated);
        }
      })
    );
  }

  changePassword(oldPassword: string, newPassword: string): Observable<any> {
    const data = {
      oldPassword: oldPassword,
      newPassword: newPassword
    };

    return this.http.post('http://localhost:3000/api/auth/change-password', data);
  }

  private handleAuthenticationError(error: any): void {
    console.error('Authentication error:', error);
    this.logout();
  }

  checkSessionValidity(): void {
    const token = this.getToken();
    if (!token) {
      this.logout();
      return;
    }

    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      this.logout();
      return;
    }
  }
}