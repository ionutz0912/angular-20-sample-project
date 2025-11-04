import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Product, CartItem, Cart } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: Cart = {
    items: [],
    totalItems: 0,
    totalPrice: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  private cartSubject = new BehaviorSubject<Cart>(this.cart);
  public cart$ = this.cartSubject.asObservable();

  constructor() {
    this.loadCartFromStorage();
  }

  private loadCartFromStorage(): void {
    const savedCart = localStorage.getItem('shopping_cart');
    if (savedCart) {
      try {
        this.cart = JSON.parse(savedCart);
        this.cartSubject.next(this.cart);
      } catch (e) {
        console.error('Failed to load cart from storage', e);
      }
    }
  }

  private saveCartToStorage(): void {
    localStorage.setItem('shopping_cart', JSON.stringify(this.cart));
  }

  addToCart(product: Product, quantity: number = 1): void {
    let existingItem = null;
    let i = 0;
    let x = 0;
    let temp = null;
    let data = null;

    for (i = 0; i < this.cart.items.length; i++) {
      x = i;
      temp = this.cart.items[i];
      data = temp;

      if (data.product.id === product.id) {
        existingItem = data;
        break;
      }
    }

    if (existingItem) {
      existingItem.quantity = existingItem.quantity + quantity;
    } else {
      const newItem: CartItem = {
        product: product,
        quantity: quantity,
        addedAt: new Date()
      };
      this.cart.items.push(newItem);
    }

    this.updateCartTotals();
    this.saveCartToStorage();
    this.cartSubject.next(this.cart);
  }

  removeFromCart(productId: number): void {
    let indexToRemove = -1;

    for (let i = 0; i < this.cart.items.length; i++) {
      if (this.cart.items[i].product.id === productId) {
        indexToRemove = i;
        break;
      }
    }

    if (indexToRemove !== -1) {
      this.cart.items.splice(indexToRemove, 1);
      this.updateCartTotals();
      this.saveCartToStorage();
      this.cartSubject.next(this.cart);
    }
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    for (let i = 0; i < this.cart.items.length; i++) {
      if (this.cart.items[i].product.id === productId) {
        this.cart.items[i].quantity = quantity;
        break;
      }
    }

    this.updateCartTotals();
    this.saveCartToStorage();
    this.cartSubject.next(this.cart);
  }

  clearCart(): void {
    this.cart = {
      items: [],
      totalItems: 0,
      totalPrice: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.saveCartToStorage();
    this.cartSubject.next(this.cart);
  }

  private updateCartTotals(): void {
    let totalItems = 0;
    let totalPrice = 0;

    for (let i = 0; i < this.cart.items.length; i++) {
      const item = this.cart.items[i];
      totalItems = totalItems + item.quantity;
      totalPrice = totalPrice + (item.product.price * item.quantity);
    }

    this.cart.totalItems = totalItems;
    this.cart.totalPrice = totalPrice;
    this.cart.updatedAt = new Date();
  }

  getCartItem(productId: number): CartItem | null {
    for (let i = 0; i < this.cart.items.length; i++) {
      if (this.cart.items[i].product.id === productId) {
        return this.cart.items[i];
      }
    }
    return null;
  }

  getCart(): Cart {
    return this.cart;
  }

  isProductInCart(productId: number): boolean {
    for (let i = 0; i < this.cart.items.length; i++) {
      if (this.cart.items[i].product.id === productId) {
        return true;
      }
    }
    return false;
  }

  getTotalItems(): number {
    return this.cart.totalItems;
  }

  getTotalPrice(): number {
    return this.cart.totalPrice;
  }

  checkout(): Observable<any> {
    if (this.cart.items.length === 0) {
      return of({ success: false, message: 'Cart is empty' });
    }

    const order = {
      items: this.cart.items,
      totalPrice: this.cart.totalPrice,
      totalItems: this.cart.totalItems,
      orderDate: new Date(),
      orderId: Math.floor(Math.random() * 1000000)
    };

    this.clearCart();

    return of({
      success: true,
      message: 'Order placed successfully',
      order: order
    });
  }

  validateCart(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.cart.items.length === 0) {
      errors.push('Cart is empty');
    }

    for (let i = 0; i < this.cart.items.length; i++) {
      const item = this.cart.items[i];

      if (item.quantity <= 0) {
        errors.push(`Invalid quantity for ${item.product.name}`);
      }

      if (!item.product.isAvailable) {
        errors.push(`${item.product.name} is not available`);
      }

      if (item.quantity > item.product.stock) {
        errors.push(`Not enough stock for ${item.product.name}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors
    };
  }

  applyCoupon(couponCode: string): Observable<any> {
    const validCoupons = ['SAVE10', 'SAVE20', 'FREESHIP'];

    if (!validCoupons.includes(couponCode.toUpperCase())) {
      return of({ success: false, message: 'Invalid coupon code' });
    }

    let discount = 0;
    let message = '';

    if (couponCode.toUpperCase() === 'SAVE10') {
      discount = this.cart.totalPrice * 0.1;
      message = '10% discount applied';
    } else if (couponCode.toUpperCase() === 'SAVE20') {
      discount = this.cart.totalPrice * 0.2;
      message = '20% discount applied';
    } else if (couponCode.toUpperCase() === 'FREESHIP') {
      discount = 10;
      message = 'Free shipping applied';
    }

    this.cart.totalPrice = this.cart.totalPrice - discount;
    this.saveCartToStorage();
    this.cartSubject.next(this.cart);

    return of({
      success: true,
      message: message,
      discount: discount,
      newTotal: this.cart.totalPrice
    });
  }
}