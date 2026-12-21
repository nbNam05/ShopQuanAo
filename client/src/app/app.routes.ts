import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CategoryListComponent } from './pages/category-list/category-list.component';
import { ProductListComponent } from './pages/product-list/product-list.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, title: 'Tổng quan' },
  { path: 'categories', component: CategoryListComponent, title: 'Danh mục' },
  { path: 'products', component: ProductListComponent, title: 'Sản phẩm' },
  { path: '**', redirectTo: 'dashboard' },
];