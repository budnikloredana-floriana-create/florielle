import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../models/product';
import { ProductsService } from '../service/products';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.scss'
})
export class Products implements OnInit {
  private productsService = inject(ProductsService);

  products = signal<Product[]>([]);
  search = signal('');
  category = signal('Усі категорії');
  currentPage = signal(1);
  pageSize = 6;
  loading = signal(true);
  error = signal('');

  categories = [
    'Усі категорії',
    'Троянди',
    'Тюльпани',
    'Півонії',
    'Композиції'
  ];

  filteredProducts = computed(() =>
    this.products().filter(product =>
      product.name.toLowerCase().includes(this.search().toLowerCase()) &&
      (this.category() === 'Усі категорії' ||
        product.category === this.category())
    )
  );

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize))
  );

  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });

  ngOnInit() {
    this.productsService.getProducts().subscribe({
      next: products => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не вдалося завантажити товари');
        this.loading.set(false);
      }
    });
  }

  changeSearch(value: string) {
    this.search.set(value);
    this.currentPage.set(1);
  }

  changeCategory(value: string) {
    this.category.set(value);
    this.currentPage.set(1);
  }

  previousPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(page => page - 1);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(page => page + 1);
    }
  }
}