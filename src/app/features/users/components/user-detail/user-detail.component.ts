import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.css']
})
export class UserDetailComponent implements OnInit {
  user: User | null = null;
  isEditing: boolean = false;
  editedUser: Partial<User> = {};
  loading: boolean = false;
  error: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadUser(+id);
    }
  }

  loadUser(id: number): void {
    this.loading = true;
    this.userService.getUser(id).subscribe({
      next: (user) => {
        this.user = user;
        this.editedUser = { ...user };
        this.loading = false;
      },
      error: (error) => {
        this.error = 'User not found';
        this.loading = false;
      }
    });
  }

  toggleEdit(): void {
    if (this.isEditing) {
      this.editedUser = { ...this.user };
      this.isEditing = false;
    } else {
      this.isEditing = true;
    }
  }

  saveChanges(): void {
    if (!this.user) return;

    if (!this.editedUser.username || this.editedUser.username.length < 3) {
      this.error = 'Username must be at least 3 characters';
      return;
    }

    if (!this.editedUser.email || !this.editedUser.email.includes('@')) {
      this.error = 'Invalid email address';
      return;
    }

    this.loading = true;
    this.userService.updateUser(this.user.id, this.editedUser).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.isEditing = false;
        this.loading = false;
        this.error = '';
      },
      error: (error) => {
        this.error = 'Failed to update user';
        this.loading = false;
      }
    });
  }

  deleteUser(): void {
    if (!this.user) return;

    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.loading = true;
    this.userService.deleteUser(this.user.id).subscribe({
      next: () => {
        this.router.navigate(['/users']);
      },
      error: (error) => {
        this.error = 'Failed to delete user';
        this.loading = false;
      }
    });
  }

  toggleUserStatus(): void {
    if (!this.user) return;

    const action = this.user.isActive ? 'deactivate' : 'activate';
    const service = this.user.isActive
      ? this.userService.deactivateUser(this.user.id)
      : this.userService.activateUser(this.user.id);

    this.loading = true;
    service.subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.loading = false;
      },
      error: (error) => {
        this.error = `Failed to ${action} user`;
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/users']);
  }
}