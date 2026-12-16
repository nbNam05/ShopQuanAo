import { Component, OnInit, inject, signal } from '@angular/core';
import { CategoryService, Category } from '../../services/category.service';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss'
})
export class CategoryListComponent implements OnInit {
  private svc = inject(CategoryService);
  categories = signal<Category[]>([]);

  ngOnInit() {
    this.svc.getAll().subscribe(r => this.categories.set(r.data));
  }
}