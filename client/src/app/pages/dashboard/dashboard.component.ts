import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { Category, Product } from '../../models/api.models';
import { VndPipe } from '../../shared/vnd.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, VndPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private categoryApi = inject(CategoryService);
  private productApi = inject(ProductService);

  loading = signal(true);
  error = signal<string | null>(null);
  categories = signal<Category[]>([]);
  products = signal<Product[]>([]);

  totalProducts = computed(() => this.products().length);
  totalCategories = computed(() => this.categories().length);
  avgPrice = computed(() => {
    const list = this.products();
    return list.length ? list.reduce((sum, p) => sum + p.price, 0) / list.length : 0;
  });
  maxPrice = computed(() => Math.max(0, ...this.products().map(p => p.price)));

  byCategory = computed(() => {
    const counts = new Map<number, number>();
    for (const p of this.products()) {
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    }
    const max = Math.max(1, ...counts.values());
    return this.categories()
      .map(c => {
        const count = counts.get(c.id) ?? 0;
        return { id: c.id, name: c.name, count, percent: (count / max) * 100 };
      })
      .sort((a, b) => b.count - a.count);
  });

  latest = computed(() => [...this.products()].sort((a, b) => b.id - a.id).slice(0, 5));

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ cats: this.categoryApi.getAll(), prods: this.productApi.getAll() }).subscribe({
      next: ({ cats, prods }) => {
        this.categories.set(cats.data);
        this.products.set(prods.data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Không tải được dữ liệu. Hãy kiểm tra API đã chạy chưa.');
        this.loading.set(false);
      },
    });
  }
}