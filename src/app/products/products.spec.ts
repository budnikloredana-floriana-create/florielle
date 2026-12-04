import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Products } from './products';
import { Product } from '../models/product';
import { ProductsService } from '../service/products';

describe('Products', () => {
  let component: Products;
  let fixture: ComponentFixture<Products>;

  const testProducts: Product[] = Array.from(
    { length: 8 },
    (_, i) => ({
      id: i + 1,
      name: i === 0 ? 'Рожева ніжність' : `Букет ${i + 1}`,
      category: i < 4 ? 'Троянди' : 'Тюльпани',
      price: 850,
      description: 'Красивий букет квітів',
      image: 'images/roses.jpg',
      inStock: true
    })
  );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [
        {
          provide: ProductsService,
          useValue: {
            getProducts: () => of(testProducts)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Products);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should load products', () => {
    expect(component.products().length).toBe(8);
  });

  it('should search products by name', () => {
    component.changeSearch('Рожева');
    expect(component.filteredProducts().length).toBe(1);
  });

  it('should filter products by category', () => {
    component.changeCategory('Троянди');
    expect(component.filteredProducts().length).toBe(4);
  });

  it('should display six products per page', () => {
    expect(component.paginatedProducts().length).toBe(6);
  });

  it('should calculate total pages', () => {
    expect(component.totalPages()).toBe(2);
  });

  it('should go to next page', () => {
    component.nextPage();
    expect(component.currentPage()).toBe(2);
  });

  it('should go to previous page', () => {
    component.nextPage();
    component.previousPage();
    expect(component.currentPage()).toBe(1);
  });

  it('should reset page after search', () => {
    component.nextPage();
    component.changeSearch('Рожева');
    expect(component.currentPage()).toBe(1);
  });
}); 