import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../models/product';
import { ProductsService } from '../service/products';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {
  private productsService = inject(ProductsService);

  products = signal<Product[]>([]);
  showForm = signal(false);
  editingId = signal<number | null>(null);
  message = signal('');
  error = signal('');
  saving = signal(false);

  categories = [
    'Троянди',
    'Тюльпани',
    'Півонії',
    'Композиції'
  ];

  form: Omit<Product, 'id'> = this.emptyForm();

  totalProducts = computed(() => this.products().length);

  availableProducts = computed(() =>
    this.products().filter(product => product.inStock).length
  );

  unavailableProducts = computed(() =>
    this.products().filter(product => !product.inStock).length
  );

  ngOnInit() {
    this.loadProducts();
  }

  emptyForm(): Omit<Product, 'id'> {
    return {
      name: '',
      category: 'Троянди',
      price: 0,
      description: '',
      image: '',
      inStock: true
    };
  }

  loadProducts() {
    this.productsService.getProducts().subscribe({
      next: products => this.products.set(products),
      error: () => this.error.set('Не вдалося завантажити товари')
    });
  }

  openAddForm() {
    this.form = this.emptyForm();
    this.editingId.set(null);
    this.message.set('');
    this.error.set('');
    this.showForm.set(true);
  }

  editProduct(product: Product) {
    this.form = {
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      image: product.image,
      inStock: product.inStock
    };

    this.editingId.set(product.id);
    this.message.set('');
    this.error.set('');
    this.showForm.set(true);
  }

  saveProduct() {
    if (this.saving()) {
      return;
    }

    if (
      !this.form.name.trim() ||
      !this.form.description.trim() ||
      !this.form.image.trim() ||
      !Number.isFinite(this.form.price) ||
      this.form.price <= 0
    ) {
      this.error.set('Заповніть усі поля правильно');
      return;
    }

    this.error.set('');
    this.saving.set(true);

    const id = this.editingId();

    const request = id === null
      ? this.productsService.addProduct(this.form)
      : this.productsService.updateProduct(id, {
          id,
          ...this.form
        });

    request.subscribe({
      next: () => {
        this.message.set(
          id === null
            ? 'Товар успішно додано!'
            : 'Товар успішно оновлено!'
        );

        this.saving.set(false);
        this.closeForm();
        this.loadProducts();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Не вдалося зберегти товар');
      }
    });
  }

  deleteProduct(product: Product) {
    if (confirm(`Видалити товар "${product.name}"?`)) {
      this.error.set('');

      this.productsService.deleteProduct(product.id).subscribe({
        next: () => {
          this.message.set('Товар успішно видалено!');
          this.loadProducts();
        },
        error: () => this.error.set('Не вдалося видалити товар')
      });
    }
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form = this.emptyForm();
    this.error.set('');
  }
}