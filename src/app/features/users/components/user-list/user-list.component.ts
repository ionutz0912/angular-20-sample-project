import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserService } from '../../services/user.service';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit, OnDestroy {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm: string = '';
  sortColumn: string = '';
  sortDirection: string = 'asc';
  selectedUsers: number[] = [];
  filterRole: string = 'all';
  filterStatus: string = 'all';
  loading: boolean = false;
  error: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;
  searchSubject: Subject<string> = new Subject();
  subscriptions: Subscription[] = [];
  statistics: any = null;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.setupSearch();
    this.loadStatistics();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';

    const sub = this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load users';
        this.loading = false;
        console.error(error);
      }
    });

    this.subscriptions.push(sub);
  }

  setupSearch(): void {
    const sub = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchTerm => {
      this.searchUsers(searchTerm);
    });

    this.subscriptions.push(sub);
  }

  loadStatistics(): void {
    const sub = this.userService.getUserStatistics().subscribe({
      next: (stats) => {
        this.statistics = stats;
      },
      error: (error) => {
        console.error('Failed to load statistics', error);
      }
    });

    this.subscriptions.push(sub);
  }

  onSearchChange(term: string): void {
    this.searchSubject.next(term);
  }

  searchUsers(term: string): void {
    if (!term || term.trim() === '') {
      this.applyFilters();
      return;
    }

    this.loading = true;
    const sub = this.userService.searchUsers(term).subscribe({
      next: (users) => {
        this.filteredUsers = users;
        this.applyRoleAndStatusFilters();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Search failed';
        this.loading = false;
      }
    });

    this.subscriptions.push(sub);
  }

  applyFilters(): void {
    let result = [...this.users];

    if (this.filterRole !== 'all') {
      result = result.filter(user => user.role === this.filterRole);
    }

    if (this.filterStatus === 'active') {
      result = result.filter(user => user.isActive === true);
    } else if (this.filterStatus === 'inactive') {
      result = result.filter(user => user.isActive === false);
    }

    this.filteredUsers = result;
    this.calculatePagination();
  }

  applyRoleAndStatusFilters(): void {
    let result = [...this.filteredUsers];

    if (this.filterRole !== 'all') {
      result = result.filter(user => user.role === this.filterRole);
    }

    if (this.filterStatus === 'active') {
      result = result.filter(user => user.isActive === true);
    } else if (this.filterStatus === 'inactive') {
      result = result.filter(user => user.isActive === false);
    }

    this.filteredUsers = result;
    this.calculatePagination();
  }

  sortUsers(column: string): void {
    if (this.sortColumn === column) {
      if (this.sortDirection === 'asc') {
        this.sortDirection = 'desc';
      } else {
        this.sortDirection = 'asc';
      }
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredUsers.sort((a: any, b: any) => {
      let valueA = a[column];
      let valueB = b[column];

      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }

  toggleUserSelection(userId: number): void {
    const index = this.selectedUsers.indexOf(userId);
    if (index > -1) {
      this.selectedUsers.splice(index, 1);
    } else {
      this.selectedUsers.push(userId);
    }
  }

  selectAllUsers(): void {
    if (this.selectedUsers.length === this.filteredUsers.length) {
      this.selectedUsers = [];
    } else {
      this.selectedUsers = this.filteredUsers.map(u => u.id);
    }
  }

  deleteSelectedUsers(): void {
    if (this.selectedUsers.length === 0) {
      alert('No users selected');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${this.selectedUsers.length} users?`)) {
      return;
    }

    let deletedCount = 0;
    let errorCount = 0;

    for (let i = 0; i < this.selectedUsers.length; i++) {
      const userId = this.selectedUsers[i];

      this.userService.deleteUser(userId).subscribe({
        next: () => {
          deletedCount++;
          if (deletedCount + errorCount === this.selectedUsers.length) {
            this.selectedUsers = [];
            this.loadUsers();
            alert(`Deleted ${deletedCount} users`);
          }
        },
        error: (error) => {
          errorCount++;
          console.error(`Failed to delete user ${userId}`, error);
          if (deletedCount + errorCount === this.selectedUsers.length) {
            this.selectedUsers = [];
            this.loadUsers();
            alert(`Deleted ${deletedCount} users, ${errorCount} failed`);
          }
        }
      });
    }
  }

  activateSelectedUsers(): void {
    if (this.selectedUsers.length === 0) {
      alert('No users selected');
      return;
    }

    const updates = { isActive: true };
    this.userService.bulkUpdateUsers(this.selectedUsers, updates).subscribe({
      next: (users) => {
        this.loadUsers();
        this.selectedUsers = [];
        alert(`Activated ${users.length} users`);
      },
      error: (error) => {
        this.error = 'Failed to activate users';
        console.error(error);
      }
    });
  }

  deactivateSelectedUsers(): void {
    if (this.selectedUsers.length === 0) {
      alert('No users selected');
      return;
    }

    const updates = { isActive: false };
    this.userService.bulkUpdateUsers(this.selectedUsers, updates).subscribe({
      next: (users) => {
        this.loadUsers();
        this.selectedUsers = [];
        alert(`Deactivated ${users.length} users`);
      },
      error: (error) => {
        this.error = 'Failed to deactivate users';
        console.error(error);
      }
    });
  }

  viewUserDetails(userId: number): void {
    this.router.navigate(['/users', userId]);
  }

  createNewUser(): void {
    this.router.navigate(['/users/new']);
  }

  exportUsers(): void {
    this.userService.exportUsersData().subscribe({
      next: (data) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `users_export_${new Date().getTime()}.json`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        this.error = 'Failed to export users';
        console.error(error);
      }
    });
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  getPaginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredUsers.slice(start, end);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onFilterRoleChange(): void {
    this.applyFilters();
  }

  onFilterStatusChange(): void {
    this.applyFilters();
  }
}