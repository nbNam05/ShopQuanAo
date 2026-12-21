import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  menuOpen = signal(false);
  nav = [
    { path: '/dashboard', label: 'Tổng quan', icon: '📊' },
    { path: '/categories', label: 'Danh mục', icon: '🗂️' },
    { path: '/products', label: 'Sản phẩm', icon: '👕' },
  ];
}