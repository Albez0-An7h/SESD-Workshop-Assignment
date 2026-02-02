import { UserRole, SortOrder } from "./enums";

export interface CreateUserDto {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
}

export interface UpdateUserDto {
    name?: string;
    email?: string;
    password?: string;
    role?: UserRole;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface CreateAuthorDto {
    name: string;
}

export interface UpdateAuthorDto {
    name?: string;
}

export interface CreateCategoryDto {
    name: string;
}

export interface UpdateCategoryDto {
    name?: string;
}

export interface CreateBookDto {
    title: string;
    isbn: string;
    author: string;
    category: string;
    totalCopies: number;
}

export interface UpdateBookDto {
    title?: string;
    isbn?: string;
    author?: string;
    category?: string;
    totalCopies?: number;
}

export interface BookSearchDto {
    page?: number;
    limit?: number;
    search?: string;
    author?: string;
    category?: string;
    available?: boolean;
    sortBy?: 'title' | 'createdAt' | 'author';
    sortOrder?: SortOrder;
}

export interface CreateLoanDto {
    userId: string;
    bookId: string;
    dueDate?: Date;
}

export interface ReturnBookDto {
    loanId: string;
    returnDate?: Date;
}

export interface LoanQueryDto {
    page?: number;
    limit?: number;
    userId?: string;
    bookId?: string;
    status?: string;
    overdue?: boolean;
}

export interface PaginationDto {
    page?: number;
    limit?: number;
}