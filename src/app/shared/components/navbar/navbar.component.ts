import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  /** Título opcional que se muestra a la izquierda (ej: "Biblioteca") */
  @Input() title = '';

  constructor(private auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout();
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }
}