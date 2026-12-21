import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { Category, Product } from '../../models/api.models';
import { VndPipe } from '../../shared/vnd.pipe';
import { hue } from '../../shared/color';

type SortKey = 'name' | 'price-asc' | 'price-desc';

@Component({
  selector: 'app-product-list',
  imports: [VndPipe],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent {
  private productApi = inject(ProductService);
  private categoryApi = inject(CategoryService);
  private route = inject(ActivatedRoute);

  hue = hue;
  readonly pageSize = 8;

  loading = signal(true);
  error = signal<string | null>(null);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  selected = signal<Product | null>(null);

  query = signal('');
  categoryId = signal(Number(this.route.snapshot.queryParamMap.get('categoryId')) || 0);
  sort = signal<SortKey>('name');
  page = signal(1);

  categoryMap = computed(() => new Map(this.categories().map(c => [c.id, c.name])));

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.categoryId();
    const list = this.products().filter(
      p =>
        (!cat || p.categoryId === cat) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.brand ?? '').toLowerCase().includes(q)),
    );
    switch (this.sort()) {
      case 'price-asc': return list.sort((a, b) => a.price - b.price);
      case 'price-desc': return list.sort((a, b) => b.price - a.price);
      default: return list.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    }
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  currentPage = computed(() => Math.min(this.page(), this.totalPages()));
  paged = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ prods: this.productApi.getAll(), cats: this.categoryApi.getAll() }).subscribe({
      next: ({ prods, cats }) => {
        this.products.set(prods.data);
        this.categories.set(cats.data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Không tải được sản phẩm. Hãy kiểm tra API đã chạy chưa.');
        this.loading.set(false);
      },
    });
  }

  setQuery(v: string) { this.query.set(v); this.page.set(1); }
  setCategory(v: number) { this.categoryId.set(v); this.page.set(1); }
  setSort(v: SortKey) { this.sort.set(v); this.page.set(1); }
  reset() { this.query.set(''); this.categoryId.set(0); this.sort.set('name'); this.page.set(1); }
  go(step: number) { this.page.set(this.currentPage() + step); }
}