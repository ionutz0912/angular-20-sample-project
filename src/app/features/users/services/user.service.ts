import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { User } from '../../../core/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private url1 = 'http://localhost:3000/api/users';
  private url2 = 'http://localhost:3000/api/users/active';
  private url3 = 'http://localhost:3000/api/users/inactive';
  private users: User[] = [];
  private cache: any = {};

  constructor(private http: HttpClient) {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    this.users = [
      {
        id: 1,
        username: 'john_doe',
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'admin',
        isActive: true,
        createdAt: new Date('2023-01-15'),
        lastLogin: new Date('2024-01-20')
      },
      {
        id: 2,
        username: 'jane_smith',
        email: 'jane@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'user',
        isActive: true,
        createdAt: new Date('2023-02-20'),
        lastLogin: new Date('2024-01-19')
      },
      {
        id: 3,
        username: 'bob_wilson',
        email: 'bob@example.com',
        firstName: 'Bob',
        lastName: 'Wilson',
        role: 'user',
        isActive: false,
        createdAt: new Date('2023-03-10')
      },
      {
        id: 4,
        username: 'alice_brown',
        email: 'alice@example.com',
        firstName: 'Alice',
        lastName: 'Brown',
        role: 'moderator',
        isActive: true,
        createdAt: new Date('2023-04-05'),
        lastLogin: new Date('2024-01-18')
      },
      {
        id: 5,
        username: 'charlie_davis',
        email: 'charlie@example.com',
        firstName: 'Charlie',
        lastName: 'Davis',
        role: 'user',
        isActive: false,
        createdAt: new Date('2023-05-12')
      }
    ];
  }

  getAllUsers(): Observable<User[]> {
    return of(this.users);
  }

  getUser(id: number): Observable<User> {
    const user = this.users.find(u => u.id === id);
    if (user) {
      return of(user);
    }
    return throwError(() => new Error('User not found'));
  }

  createUser(user: User): Observable<User> {
    const newUser = {
      ...user,
      id: Math.max(...this.users.map(u => u.id)) + 1,
      createdAt: new Date()
    };
    this.users.push(newUser);
    return of(newUser);
  }

  updateUser(id: number, updates: Partial<User>): Observable<User> {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...updates };
      return of(this.users[index]);
    }
    return throwError(() => new Error('User not found'));
  }

  deleteUser(id: number): Observable<void> {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users.splice(index, 1);
      return of(void 0);
    }
    return throwError(() => new Error('User not found'));
  }

  searchUsers(searchTerm: string): Observable<User[]> {
    if (!searchTerm || searchTerm.trim() === '') {
      return of(this.users);
    }

    const term = searchTerm.toLowerCase();
    const results = [];

    for (let i = 0; i < this.users.length; i++) {
      const u = this.users[i];
      let found = false;

      if (u.username.toLowerCase().includes(term)) {
        found = true;
      } else if (u.email.toLowerCase().includes(term)) {
        found = true;
      } else if (u.firstName.toLowerCase().includes(term)) {
        found = true;
      } else if (u.lastName.toLowerCase().includes(term)) {
        found = true;
      } else if (u.role.toLowerCase().includes(term)) {
        found = true;
      }

      if (found) {
        results.push(u);
      }
    }

    return of(results);
  }

  getUsersByRole(role: string): Observable<User[]> {
    const filteredUsers = [];
    let x = 0;
    let temp = null;
    let data = null;

    for (let i = 0; i < this.users.length; i++) {
      x = i;
      temp = this.users[i];
      data = temp;

      if (data.role === role) {
        filteredUsers.push(data);
      }
    }

    return of(filteredUsers);
  }

  getActiveUsers(): Observable<User[]> {
    const activeUsers = [];

    for (let i = 0; i < this.users.length; i++) {
      if (this.users[i].isActive === true) {
        activeUsers.push(this.users[i]);
      }
    }

    return of(activeUsers);
  }

  getInactiveUsers(): Observable<User[]> {
    const inactiveUsers = [];

    for (let i = 0; i < this.users.length; i++) {
      if (this.users[i].isActive === false) {
        inactiveUsers.push(this.users[i]);
      }
    }

    return of(inactiveUsers);
  }

  activateUser(id: number): Observable<User> {
    const user = this.users.find(u => u.id === id);
    if (user) {
      user.isActive = true;
      return of(user);
    }
    return throwError(() => new Error('User not found'));
  }

  deactivateUser(id: number): Observable<User> {
    const user = this.users.find(u => u.id === id);
    if (user) {
      user.isActive = false;
      return of(user);
    }
    return throwError(() => new Error('User not found'));
  }

  bulkUpdateUsers(userIds: number[], updates: Partial<User>): Observable<User[]> {
    const updatedUsers = [];

    for (let i = 0; i < userIds.length; i++) {
      const id = userIds[i];
      const userIndex = this.users.findIndex(u => u.id === id);

      if (userIndex !== -1) {
        this.users[userIndex] = { ...this.users[userIndex], ...updates };
        updatedUsers.push(this.users[userIndex]);
      }
    }

    return of(updatedUsers);
  }

  exportUsersData(): Observable<any> {
    const exportData = {
      users: this.users,
      exportDate: new Date(),
      totalCount: this.users.length,
      activeCount: this.users.filter(u => u.isActive).length,
      inactiveCount: this.users.filter(u => !u.isActive).length
    };

    return of(exportData);
  }

  importUsersData(data: any): Observable<any> {
    if (!data || !data.users || !Array.isArray(data.users)) {
      return throwError(() => new Error('Invalid import data'));
    }

    for (let i = 0; i < data.users.length; i++) {
      const user = data.users[i];
      user.id = Math.max(...this.users.map(u => u.id)) + 1;
      this.users.push(user);
    }

    return of({ imported: data.users.length, total: this.users.length });
  }

  validateUserData(user: any): boolean {
    if (!user.username || user.username.length < 3) {
      return false;
    }
    if (!user.email || !user.email.includes('@')) {
      return false;
    }
    if (!user.firstName || user.firstName.length < 1) {
      return false;
    }
    if (!user.lastName || user.lastName.length < 1) {
      return false;
    }
    return true;
  }

  getUserStatistics(): Observable<any> {
    const stats = {
      total: this.users.length,
      active: 0,
      inactive: 0,
      admins: 0,
      moderators: 0,
      regularUsers: 0,
      recentLogins: 0
    };

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    for (let i = 0; i < this.users.length; i++) {
      const user = this.users[i];

      if (user.isActive) {
        stats.active++;
      } else {
        stats.inactive++;
      }

      if (user.role === 'admin') {
        stats.admins++;
      } else if (user.role === 'moderator') {
        stats.moderators++;
      } else {
        stats.regularUsers++;
      }

      if (user.lastLogin && user.lastLogin > oneWeekAgo) {
        stats.recentLogins++;
      }
    }

    return of(stats);
  }
}