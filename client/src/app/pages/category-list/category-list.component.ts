import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { Category, Product } from '../../models/api.models';
import { hue } from '../../shared/color';

@Component({
  selector: 'app-category-list',
  imports: [RouterLink],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss',
})
export class CategoryListComponent {
  private categoryApi = inject(CategoryService);
  private productApi = inject(ProductService);

  hue = hue;
  loading = signal(true);
  error = signal<string | null>(null);
  categories = signal<Category[]>([]);
  products = signal<Product[]>([]);
  query = signal('');

  counts = computed(() => {
    const map = new Map<number, number>();
    for (const p of this.products()) map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    return map;
  });

  visible = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.categories().filter(
      c => !q || c.name.toLowerCase().includes(q) || (c.description ?? '').toLowerCase().includes(q),
    );
  });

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
        this.error.set('Không tải được danh mục. Hãy kiểm tra API đã chạy chưa.');
        this.loading.set(false);
      },
    });
  }
}