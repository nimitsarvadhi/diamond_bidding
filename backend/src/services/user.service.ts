import bcrypt from 'bcryptjs';
import { Op, WhereOptions } from 'sequelize';
import { User } from '../models';
import { UserAttributes } from '../models/User';
import { UserRole, PaginatedResponse } from '../types';
import { AppError } from '../middlewares/error.middleware';

// Response type for user data (without password)
export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Query params for listing users
export interface ListUsersQuery {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// Create user input
export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  isActive?: boolean;
}

// Update user input
export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
}

class UserService {
  private readonly SALT_ROUNDS = 12;

  /**
   * Format user for response (exclude password)
   */
  private formatUser(user: User): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * Hash password
   */
  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Create a new user (Admin only)
   */
  async createUser(data: CreateUserInput): Promise<UserResponse> {
    // Check if email already exists
    const existingUser = await User.findOne({
      where: { email: data.email.toLowerCase() },
    });

    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    // Hash password
    const hashedPassword = await this.hashPassword(data.password);

    // Create user
    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      role: data.role || UserRole.USER,
      isActive: data.isActive !== undefined ? data.isActive : true,
    });

    return this.formatUser(user);
  }

  /**
   * Get all users with pagination and filtering
   */
  async listUsers(query: ListUsersQuery): Promise<PaginatedResponse<UserResponse>> {
    const {
      page = 1,
      limit = 10,
      role,
      isActive,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    // Build where clause
    const where: WhereOptions<UserAttributes> = {};

    if (role) {
      where.role = role;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      Object.assign(where, {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
        ],
      });
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Fetch users
    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit,
      offset,
    });

    // Calculate pagination info
    const totalPages = Math.ceil(count / limit);

    return {
      data: rows.map((user) => this.formatUser(user)),
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
      },
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: number): Promise<UserResponse> {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return this.formatUser(user);
  }

  /**
   * Update user (Admin only)
   */
  async updateUser(userId: number, data: UpdateUserInput): Promise<UserResponse> {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check if email is being changed and if it's already taken
    if (data.email && data.email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({
        where: { email: data.email.toLowerCase() },
      });

      if (existingUser) {
        throw new AppError('Email already in use', 409);
      }
    }

    // Prepare update data
    const updateData: Partial<UserAttributes> = {};

    if (data.name) {
      updateData.name = data.name;
    }

    if (data.email) {
      updateData.email = data.email.toLowerCase();
    }

    if (data.password) {
      updateData.password = await this.hashPassword(data.password);
    }

    // Update user
    await user.update(updateData);

    return this.formatUser(user);
  }

  /**
   * Assign role to user (Admin only)
   */
  async assignRole(userId: number, role: UserRole, adminUserId: number): Promise<UserResponse> {
    // Prevent admin from changing their own role
    if (userId === adminUserId) {
      throw new AppError('You cannot change your own role', 403);
    }

    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.update({ role });

    return this.formatUser(user);
  }

  /**
   * Toggle user active status (Admin only)
   */
  async toggleStatus(userId: number, isActive: boolean, adminUserId: number): Promise<UserResponse> {
    // Prevent admin from deactivating themselves
    if (userId === adminUserId && !isActive) {
      throw new AppError('You cannot deactivate your own account', 403);
    }

    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.update({ isActive });

    return this.formatUser(user);
  }

  /**
   * Delete user (Admin only)
   */
  async deleteUser(userId: number, adminUserId: number): Promise<void> {
    // Prevent admin from deleting themselves
    if (userId === adminUserId) {
      throw new AppError('You cannot delete your own account', 403);
    }

    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check if user is admin
    if (user.role === UserRole.ADMIN) {
      // Count remaining admins
      const adminCount = await User.count({
        where: { role: UserRole.ADMIN },
      });

      if (adminCount <= 1) {
        throw new AppError('Cannot delete the last admin user', 403);
      }
    }

    await user.destroy();
  }

  /**
   * Get user statistics (Admin only)
   */
  async getUserStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    adminCount: number;
    userCount: number;
  }> {
    const [totalUsers, activeUsers, adminCount] = await Promise.all([
      User.count(),
      User.count({ where: { isActive: true } }),
      User.count({ where: { role: UserRole.ADMIN } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      adminCount,
      userCount: totalUsers - adminCount,
    };
  }
}

export default new UserService();
