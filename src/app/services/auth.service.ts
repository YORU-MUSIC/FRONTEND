import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, throwError, of, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  username: string;
  email: string;
  avatar_url?: string;
}

const DEMO_USER: User = {
  id: 999,
  username: 'demo',
  email: 'demo@yoru.app',
};

const DEMO_TOKEN = 'demo-token-yoru-music';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = `${environment.apiUrl}/auth`;
  user = signal<User | null>(null);

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('yoru_user');
    if (stored) {
      try { this.user.set(JSON.parse(stored)); } catch { /* noop */ }
    }
  }

  get token(): string | null {
    return localStorage.getItem('yoru_token');
  }

  get isDemo(): boolean {
    return this.token === DEMO_TOKEN;
  }

  register(data: { username: string; email: string; password: string }) {
    return this.http.post<{ token: string; user: User }>(`${this.base}/register`, data)
      .pipe(tap(res => this.saveSession(res.token, res.user)));
  }

  login(data: { email: string; password: string }): Observable<{ token: string; user: User }> {
    // 🎭 LOGIN DEMO
    const isDemoCreds =
      (data.email === 'demo' || data.email === 'demo@yoru.app') &&
      data.password === 'demo123';

    if (isDemoCreds) {
      return of({ token: DEMO_TOKEN, user: DEMO_USER })
        .pipe(tap(res => this.saveSession(res.token, res.user)));
    }

    return this.http.post<{ token: string; user: User }>(`${this.base}/login`, data)
      .pipe(
        tap(res => this.saveSession(res.token, res.user)),
        catchError((err: HttpErrorResponse) => {
          // Si el backend no responde y estamos en demo → entrar igual
          if (environment.demoMode && (err.status === 0 || err.status >= 500)) {
            console.warn('⚠️ Backend no disponible, entrando en modo demo');
            this.saveSession(DEMO_TOKEN, DEMO_USER);
            return of({ token: DEMO_TOKEN, user: DEMO_USER });
          }
          return throwError(() => err);
        })
      );
  }

  forgotPassword(email: string) {
    if (environment.demoMode) {
      return of({ message: 'Modo demo: usa el código 123456' });
    }
    return this.http.post<{ message: string }>(`${this.base}/forgot-password`, { email });
  }

  verifyCode(email: string, code: string) {
    if (environment.demoMode && code === '123456') {
      return of({ valid: true });
    }
    return this.http.post<{ valid: boolean }>(`${this.base}/verify-code`, { email, code });
  }

  resetPassword(email: string, code: string, newPassword: string) {
    if (environment.demoMode && code === '123456') {
      return of({ message: 'Modo demo: contraseña actualizada' });
    }
    return this.http.post<{ message: string }>(`${this.base}/reset-password`, {
      email, code, newPassword
    });
  }

  me(): Observable<{ user: User }> {
    if (this.isDemo) {
      return of({ user: DEMO_USER }).pipe(tap(res => this.user.set(res.user)));
    }
    return this.http.get<{ user: User }>(`${this.base}/me`)
      .pipe(tap(res => this.user.set(res.user)));
  }

  logout() {
    localStorage.removeItem('yoru_token');
    localStorage.removeItem('yoru_user');
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  private saveSession(token: string, user: User) {
    localStorage.setItem('yoru_token', token);
    localStorage.setItem('yoru_user', JSON.stringify(user));
    this.user.set(user);
  }
}