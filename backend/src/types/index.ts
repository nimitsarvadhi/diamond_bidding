// User roles enum
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

// Bid status enum
export enum BidStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

// Bid statuses that allow editing
export const BID_EDITABLE_STATUSES: BidStatus[] = [BidStatus.DRAFT];

// Bid statuses that are read-only
export const BID_READONLY_STATUSES: BidStatus[] = [BidStatus.ACTIVE, BidStatus.CLOSED, BidStatus.CANCELLED];

// Generic pagination interface
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// Pagination response
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}
