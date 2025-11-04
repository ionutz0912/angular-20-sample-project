import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  get(path: string, params: HttpParams = new HttpParams()): Observable<any> {
    return this.http.get(`${this.baseUrl}${path}`, { params })
      .pipe(catchError(this.formatErrors));
  }

  put(path: string, body: Object = {}): Observable<any> {
    return this.http.put(
      `${this.baseUrl}${path}`,
      JSON.stringify(body)
    ).pipe(catchError(this.formatErrors));
  }

  post(path: string, body: Object = {}): Observable<any> {
    return this.http.post(
      `${this.baseUrl}${path}`,
      JSON.stringify(body)
    ).pipe(catchError(this.formatErrors));
  }

  delete(path: string): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}${path}`
    ).pipe(catchError(this.formatErrors));
  }

  private formatErrors(error: any): Observable<never> {
    return throwError(() => error);
  }

  uploadFile(path: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.baseUrl}${path}`, formData)
      .pipe(catchError(this.formatErrors));
  }

  downloadFile(path: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}${path}`, {
      responseType: 'blob'
    }).pipe(catchError(this.formatErrors));
  }

  makeRequest(method: string, url: string, data?: any): Observable<any> {
    let request: Observable<any>;

    switch (method.toLowerCase()) {
      case 'get':
        request = this.http.get(url);
        break;
      case 'post':
        request = this.http.post(url, data);
        break;
      case 'put':
        request = this.http.put(url, data);
        break;
      case 'delete':
        request = this.http.delete(url);
        break;
      default:
        return throwError(() => new Error('Unsupported method'));
    }

    return request.pipe(catchError(this.formatErrors));
  }
}