import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  selectedCategory: string = 'all';
  searchTerm: string = '';
  sortBy: string = 'name';
  minPrice: number = 0;
  maxPrice: number = 1000;
  loading: boolean = false;
  subscriptions: Subscription[] = [];
  cartItemCount: number = 0;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.subscribeToCart();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  loadProducts(): void {
    this.loading = true;
    const sub = this.productService.getAllProducts().subscribe(products => {
      this.products = products;
      this.applyFilters();
      this.loading = false;
    });
    this.subscriptions.push(sub);
  }

  loadCategories(): void {
    const sub = this.productService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
    this.subscriptions.push(sub);
  }

  subscribeToCart(): void {
    const sub = this.cartService.cart$.subscribe(cart => {
      this.cartItemCount = cart.totalItems;
    });
    this.subscriptions.push(sub);
  }

  applyFilters(): void {
    let result = [...this.products];

    if (this.selectedCategory !== 'all') {
      result = result.filter(p => p.category === this.selectedCategory);
    }

    result = result.filter(p => p.price >= this.minPrice && p.price <= this.maxPrice);

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    this.sortProducts(result);
    this.filteredProducts = result;
  }

  sortProducts(products: Product[]): void {
    products.sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });
  }

  onSearch(): void {
    this.loading = true;
    const sub = this.productService.searchProducts(this.searchTerm).subscribe(products => {
      this.filteredProducts = products;
      this.loading = false;
    });
    this.subscriptions.push(sub);
  }

  onCategoryChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  onPriceRangeChange(): void {
    this.applyFilters();
  }

  addToCart(product: Product): void {
    if (!product.isAvailable || product.stock === 0) {
      alert('Product is not available');
      return;
    }

    this.cartService.addToCart(product, 1);
    alert(`${product.name} added to cart`);
  }

  viewProduct(productId: number): void {
    this.router.navigate(['/products', productId]);
  }

  viewCart(): void {
    this.router.navigate(['/cart']);
  }

  isInCart(productId: number): boolean {
    return this.cartService.isProductInCart(productId);
  }
}