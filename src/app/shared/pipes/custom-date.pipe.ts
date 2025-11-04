import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'customDate',
  standalone: true
})
export class CustomDatePipe implements PipeTransform {
  transform(value: Date | string | null, format: string = 'medium'): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);

    if (isNaN(date.getTime())) {
      return '';
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    switch (format) {
      case 'relative':
        if (diffSeconds < 60) {
          return 'just now';
        } else if (diffMinutes < 60) {
          return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
          return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else if (diffDays < 30) {
          return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        } else {
          return this.formatDate(date, 'medium');
        }

      case 'short':
        return this.formatDate(date, 'short');

      case 'medium':
        return this.formatDate(date, 'medium');

      case 'long':
        return this.formatDate(date, 'long');

      case 'full':
        return this.formatDate(date, 'full');

      case 'custom':
        return this.formatCustom(date);

      default:
        return this.formatWithPattern(date, format);
    }
  }

  private formatDate(date: Date, type: string): string {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const monthsShort = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const days = [
      'Sunday', 'Monday', 'Tuesday', 'Wednesday',
      'Thursday', 'Friday', 'Saturday'
    ];

    const daysShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const month = date.getMonth();
    const day = date.getDate();
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const dayOfWeek = date.getDay();

    const hour12 = hours % 12 || 12;
    const ampm = hours < 12 ? 'AM' : 'PM';

    switch (type) {
      case 'short':
        return `${month + 1}/${day}/${year.toString().substr(2)}`;

      case 'medium':
        return `${monthsShort[month]} ${day}, ${year}`;

      case 'long':
        return `${months[month]} ${day}, ${year} at ${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;

      case 'full':
        return `${days[dayOfWeek]}, ${months[month]} ${day}, ${year} at ${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;

      default:
        return date.toString();
    }
  }

  private formatCustom(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }

  private formatWithPattern(date: Date, pattern: string): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    let result = pattern;
    result = result.replace('YYYY', year.toString());
    result = result.replace('YY', year.toString().substr(2));
    result = result.replace('MM', month);
    result = result.replace('DD', day);
    result = result.replace('HH', hours);
    result = result.replace('mm', minutes);
    result = result.replace('ss', seconds);

    return result;
  }
}