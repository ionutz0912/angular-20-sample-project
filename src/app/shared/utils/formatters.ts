export class Formatters {
  static formatCurrency(value: number, currency: string = 'USD'): string {
    if (isNaN(value)) {
      return '';
    }

    const symbols: { [key: string]: string } = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'JPY': '¥'
    };

    const symbol = symbols[currency] || currency;
    const formatted = value.toFixed(2);

    return `${symbol}${formatted}`;
  }

  static formatDate(date: Date | string, format: string = 'MM/DD/YYYY'): string {
    if (!date) {
      return '';
    }

    const d = new Date(date);
    if (isNaN(d.getTime())) {
      return '';
    }

    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const seconds = d.getSeconds().toString().padStart(2, '0');

    let result = format;
    result = result.replace('MM', month);
    result = result.replace('DD', day);
    result = result.replace('YYYY', year.toString());
    result = result.replace('YY', year.toString().substr(2));
    result = result.replace('HH', hours);
    result = result.replace('mm', minutes);
    result = result.replace('ss', seconds);

    return result;
  }

  static formatPhoneNumber(phone: string): string {
    if (!phone) {
      return '';
    }

    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 10) {
      return `(${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6)}`;
    } else if (cleaned.length === 11) {
      return `+${cleaned[0]} (${cleaned.substring(1, 4)}) ${cleaned.substring(4, 7)}-${cleaned.substring(7)}`;
    }

    return phone;
  }

  static formatCreditCard(cardNumber: string): string {
    if (!cardNumber) {
      return '';
    }

    const cleaned = cardNumber.replace(/\s/g, '');
    const chunks = [];

    for (let i = 0; i < cleaned.length; i += 4) {
      chunks.push(cleaned.substring(i, i + 4));
    }

    return chunks.join(' ');
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) {
      return '0 Bytes';
    }

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static formatPercentage(value: number, decimals: number = 2): string {
    if (isNaN(value)) {
      return '';
    }

    return (value * 100).toFixed(decimals) + '%';
  }

  static truncateText(text: string, maxLength: number, suffix: string = '...'): string {
    if (!text || text.length <= maxLength) {
      return text;
    }

    return text.substring(0, maxLength - suffix.length) + suffix;
  }

  static capitalizeFirst(text: string): string {
    if (!text) {
      return '';
    }

    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  static capitalizeWords(text: string): string {
    if (!text) {
      return '';
    }

    return text.split(' ').map(word => this.capitalizeFirst(word)).join(' ');
  }

  static slugify(text: string): string {
    if (!text) {
      return '';
    }

    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  }

  static formatDuration(seconds: number): string {
    if (isNaN(seconds) || seconds < 0) {
      return '0:00';
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    let result = '';

    if (hours > 0) {
      result += hours + ':';
    }

    result += minutes.toString().padStart(hours > 0 ? 2 : 1, '0') + ':';
    result += secs.toString().padStart(2, '0');

    return result;
  }

  static formatNumber(value: number, decimals: number = 0): string {
    if (isNaN(value)) {
      return '';
    }

    return value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  static extractInitials(name: string): string {
    if (!name) {
      return '';
    }

    const words = name.trim().split(' ');
    const initials = words.map(word => word.charAt(0).toUpperCase());

    return initials.join('');
  }

  static maskEmail(email: string): string {
    if (!email || !email.includes('@')) {
      return '';
    }

    const [local, domain] = email.split('@');
    const maskedLocal = local.charAt(0) + '*'.repeat(local.length - 2) + local.charAt(local.length - 1);

    return `${maskedLocal}@${domain}`;
  }

  static maskCreditCard(cardNumber: string): string {
    if (!cardNumber) {
      return '';
    }

    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.length < 8) {
      return cardNumber;
    }

    const last4 = cleaned.slice(-4);
    const masked = '*'.repeat(cleaned.length - 4) + last4;

    return this.formatCreditCard(masked);
  }
}