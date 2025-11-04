import { AbstractControl, ValidationErrors } from '@angular/forms';

export class CustomValidators {
  static email(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(value)) {
      return { email: true };
    }

    return null;
  }

  static strongPassword(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    let strength = 0;
    let errors = [];

    if (value.length >= 8) {
      strength++;
    } else {
      errors.push('Password must be at least 8 characters');
    }

    if (/[A-Z]/.test(value)) {
      strength++;
    } else {
      errors.push('Password must contain uppercase letter');
    }

    if (/[a-z]/.test(value)) {
      strength++;
    } else {
      errors.push('Password must contain lowercase letter');
    }

    if (/[0-9]/.test(value)) {
      strength++;
    } else {
      errors.push('Password must contain number');
    }

    if (/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
      strength++;
    } else {
      errors.push('Password must contain special character');
    }

    if (strength < 5) {
      return { strongPassword: { errors: errors, strength: strength } };
    }

    return null;
  }

  static phoneNumber(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(value.replace(/[\s()-]/g, ''))) {
      return { phoneNumber: true };
    }

    return null;
  }

  static creditCard(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const cardNumber = value.replace(/\s/g, '');

    if (!/^\d{13,19}$/.test(cardNumber)) {
      return { creditCard: { message: 'Invalid card number format' } };
    }

    let sum = 0;
    let isEven = false;

    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber[i], 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    if (sum % 10 !== 0) {
      return { creditCard: { message: 'Invalid card number' } };
    }

    return null;
  }

  static dateRange(minDate?: Date, maxDate?: Date) {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) {
        return null;
      }

      const date = new Date(value);

      if (minDate && date < minDate) {
        return { dateRange: { min: minDate, actual: date } };
      }

      if (maxDate && date > maxDate) {
        return { dateRange: { max: maxDate, actual: date } };
      }

      return null;
    };
  }

  static matchPassword(passwordField: string) {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.parent?.get(passwordField);
      if (!password) {
        return null;
      }

      if (password.value !== control.value) {
        return { matchPassword: true };
      }

      return null;
    };
  }

  static url(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (!urlRegex.test(value)) {
      return { url: true };
    }

    return null;
  }

  static alphanumeric(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    if (!/^[a-zA-Z0-9]+$/.test(value)) {
      return { alphanumeric: true };
    }

    return null;
  }

  static noWhitespace(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    if (value.trim() !== value) {
      return { whitespace: true };
    }

    return null;
  }

  static minWords(minWords: number) {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) {
        return null;
      }

      const words = value.trim().split(/\s+/);
      if (words.length < minWords) {
        return { minWords: { required: minWords, actual: words.length } };
      }

      return null;
    };
  }
}