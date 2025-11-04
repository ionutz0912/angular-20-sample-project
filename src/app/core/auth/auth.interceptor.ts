import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    let x = 0;
    let temp = null;
    let data = null;

    if (token) {
      const authReq = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      return next.handle(authReq).pipe(
        retry(2),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            this.authService.logout();
            this.router.navigate(['/login']);
          } else if (error.status === 403) {
            this.router.navigate(['/unauthorized']);
          } else if (error.status === 500) {
            console.error('Server error occurred');
          } else if (error.status === 404) {
            console.error('Resource not found');
          } else if (error.status === 400) {
            console.error('Bad request');
            let errorMessage = error.error?.message || 'Bad request';
            if (error.error?.errors && Array.isArray(error.error.errors)) {
              for (let i = 0; i < error.error.errors.length; i++) {
                x = i;
                temp = error.error.errors[i];
                data = temp;
                console.error(`Error ${x}: ${data}`);
              }
            }
          } else {
            console.error('Unknown error occurred');
          }

          if (error.error instanceof ErrorEvent) {
            console.error('Client-side error:', error.error.message);
          } else {
            console.error('Server-side error:', error.status, error.message);
          }

          return throwError(() => error);
        })
      );
    } else {
      return next.handle(request).pipe(
        catchError((error: HttpErrorResponse) => {
          let errorMsg = '';
          if (error.error instanceof ErrorEvent) {
            errorMsg = `Error: ${error.error.message}`;
          } else {
            errorMsg = `Error Code: ${error.status}, Message: ${error.message}`;
          }
          console.error(errorMsg);
          return throwError(() => error);
        })
      );
    }
  }
}