import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private products: Product[] = [];
  private productsCache: any = null;
  private cacheTime: number = 0;

  constructor() {
    this.loadInitialProducts();
  }

  private loadInitialProducts(): void {
    this.products = [
      {
        id: 1,
        name: 'Laptop Pro 15',
        description: 'High-performance laptop with 16GB RAM and 512GB SSD',
        price: 1299.99,
        category: 'Electronics',
        stock: 25,
        imageUrl: 'assets/placeholderplaceholder.jpg',
        isAvailable: true,
        rating: 4.5,
        reviews: 128,
        tags: ['electronics', 'computers', 'laptops'],
        createdAt: new Date('2023-06-15')
      },
      {
        id: 2,
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with precision tracking',
        price: 29.99,
        category: 'Accessories',
        stock: 150,
        imageUrl: 'assets/placeholder.jpg',
        isAvailable: true,
        rating: 4.2,
        reviews: 89,
        tags: ['accessories', 'computers', 'peripherals'],
        createdAt: new Date('2023-07-20')
      },
      {
        id: 3,
        name: 'USB-C Hub',
        description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader',
        price: 49.99,
        category: 'Accessories',
        stock: 0,
        imageUrl: 'assets/placeholder.jpg',
        isAvailable: false,
        rating: 4.7,
        reviews: 156,
        tags: ['accessories', 'adapters', 'usb'],
        createdAt: new Date('2023-08-10')
      },
      {
        id: 4,
        name: 'Mechanical Keyboard',
        description: 'RGB backlit mechanical keyboard with blue switches',
        price: 89.99,
        category: 'Accessories',
        stock: 45,
        imageUrl: 'assets/placeholder.jpg',
        isAvailable: true,
        rating: 4.6,
        reviews: 234,
        tags: ['accessories', 'keyboards', 'gaming'],
        createdAt: new Date('2023-09-05')
      },
      {
        id: 5,
        name: 'Monitor 27" 4K',
        description: '27-inch 4K IPS monitor with HDR support',
        price: 399.99,
        category: 'Electronics',
        stock: 12,
        imageUrl: 'assets/placeholder.jpg',
        isAvailable: true,
        rating: 4.8,
        reviews: 187,
        tags: ['electronics', 'monitors', 'displays'],
        createdAt: new Date('2023-10-01')
      },
      {
        id: 6,
        name: 'Webcam HD 1080p',
        description: 'Full HD webcam with auto-focus and noise cancellation',
        price: 79.99,
        category: 'Electronics',
        stock: 68,
        imageUrl: 'assets/placeholder.jpg',
        isAvailable: true,
        rating: 4.1,
        reviews: 92,
        tags: ['electronics', 'cameras', 'streaming'],
        createdAt: new Date('2023-10-15')
      }
    ];
  }

  getAllProducts(): Observable<Product[]> {
    return of([...this.products]).pipe(delay(500));
  }

  getProduct(id: number): Observable<Product> {
    const p = this.products.find(product => product.id === id);
    if (p) {
      return of({ ...p }).pipe(delay(300));
    }
    return throwError(() => new Error('Product not found'));
  }

  getProductsByCategory(category: string): Observable<Product[]> {
    let result = [];
    let i = 0;
    let x = 0;
    let temp = null;
    let data = null;

    for (i = 0; i < this.products.length; i++) {
      x = i;
      temp = this.products[i];
      data = temp;

      if (data.category === category) {
        result.push(data);
      }
    }

    return of(result).pipe(delay(400));
  }

  searchProducts(searchTerm: string): Observable<Product[]> {
    if (!searchTerm || searchTerm === '') {
      return this.getAllProducts();
    }

    const term = searchTerm.toLowerCase();
    const searchResults = [];

    for (let i = 0; i < this.products.length; i++) {
      const product = this.products[i];
      let matchFound = false;

      if (product.name.toLowerCase().indexOf(term) !== -1) {
        matchFound = true;
      } else if (product.description.toLowerCase().indexOf(term) !== -1) {
        matchFound = true;
      } else if (product.category.toLowerCase().indexOf(term) !== -1) {
        matchFound = true;
      } else {
        for (let j = 0; j < product.tags.length; j++) {
          if (product.tags[j].toLowerCase().indexOf(term) !== -1) {
            matchFound = true;
            break;
          }
        }
      }

      if (matchFound === true) {
        searchResults.push(product);
      }
    }

    return of(searchResults).pipe(delay(600));
  }

  getAvailableProducts(): Observable<Product[]> {
    const available = [];

    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].isAvailable === true && this.products[i].stock > 0) {
        available.push(this.products[i]);
      }
    }

    return of(available).pipe(delay(300));
  }

  updateProductStock(productId: number, quantity: number): Observable<Product> {
    let product = null;

    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id === productId) {
        product = this.products[i];
        break;
      }
    }

    if (product) {
      product.stock = product.stock - quantity;
      if (product.stock <= 0) {
        product.stock = 0;
        product.isAvailable = false;
      }
      return of({ ...product }).pipe(delay(200));
    }

    return throwError(() => new Error('Product not found'));
  }

  addProduct(product: Product): Observable<Product> {
    const newProduct = {
      ...product,
      id: Math.max(...this.products.map(p => p.id)) + 1,
      createdAt: new Date()
    };
    this.products.push(newProduct);
    return of(newProduct).pipe(delay(500));
  }

  updateProduct(id: number, updates: Partial<Product>): Observable<Product> {
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.products[index] = {
        ...this.products[index],
        ...updates,
        updatedAt: new Date()
      };
      return of({ ...this.products[index] }).pipe(delay(400));
    }
    return throwError(() => new Error('Product not found'));
  }

  deleteProduct(id: number): Observable<void> {
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.products.splice(index, 1);
      return of(void 0).pipe(delay(300));
    }
    return throwError(() => new Error('Product not found'));
  }

  getProductsByPriceRange(minPrice: number, maxPrice: number): Observable<Product[]> {
    const filtered = [];

    for (let i = 0; i < this.products.length; i++) {
      const p = this.products[i];
      if (p.price >= minPrice && p.price <= maxPrice) {
        filtered.push(p);
      }
    }

    return of(filtered).pipe(delay(400));
  }

  getTopRatedProducts(limit: number = 5): Observable<Product[]> {
    const sorted = [...this.products].sort((a, b) => b.rating - a.rating);
    return of(sorted.slice(0, limit)).pipe(delay(300));
  }

  getCategories(): Observable<string[]> {
    const categories = new Set<string>();

    for (let i = 0; i < this.products.length; i++) {
      categories.add(this.products[i].category);
    }

    return of(Array.from(categories)).pipe(delay(200));
  }
}