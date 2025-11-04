import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  quantity: number = 1;
  loading: boolean = false;
  error: string = '';
  relatedProducts: Product[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProduct(+id);
    }
  }

  loadProduct(id: number): void {
    this.loading = true;
    this.productService.getProduct(id).subscribe({
      next: (product) => {
        this.product = product;
        this.loadRelatedProducts(product.category);
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Product not found';
        this.loading = false;
      }
    });
  }

  loadRelatedProducts(category: string): void {
    this.productService.getProductsByCategory(category).subscribe(products => {
      this.relatedProducts = products.filter(p => p.id !== this.product?.id).slice(0, 4);
    });
  }

  increaseQuantity(): void {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product) return;

    if (!this.product.isAvailable || this.product.stock === 0) {
      this.error = 'Product is not available';
      return;
    }

    if (this.quantity > this.product.stock) {
      this.error = 'Not enough stock available';
      return;
    }

    this.cartService.addToCart(this.product, this.quantity);
    alert(`Added ${this.quantity} x ${this.product.name} to cart`);
  }

  buyNow(): void {
    if (!this.product) return;

    this.addToCart();
    this.router.navigate(['/cart']);
  }

  viewRelatedProduct(productId: number): void {
    this.router.navigate(['/products', productId]);
    this.loadProduct(productId);
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

  isInCart(): boolean {
    return this.product ? this.cartService.isProductInCart(this.product.id) : false;
  }
}