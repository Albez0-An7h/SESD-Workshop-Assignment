import { Document, Model } from "mongoose";
import { UserRole, LoanStatus } from "./enums";

export interface UserInterface {
    id?: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface UserDocument extends Document, UserInterface { }
export type UserModelInterface = Model<UserDocument>;

export interface AuthorInterface {
    id?: string;
    name: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface AuthorDocument extends Document, AuthorInterface { }
export type AuthorModelInterface = Model<AuthorDocument>;

export interface CategoryInterface {
    id?: string;
    name: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CategoryDocument extends Document, CategoryInterface { }
export type CategoryModelInterface = Model<CategoryDocument>;

export interface BookInterface {
    id?: string;
    title: string;
    isbn: string;
    author: string; // Author ID
    category: string; // Category ID
    totalCopies: number;
    availableCopies: number;
    isDeleted?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface BookDocument extends Document, BookInterface { }
export type BookModelInterface = Model<BookDocument>;

export interface LoanInterface {
    id?: string;
    userId: string;
    bookId: string;
    issueDate: Date;
    dueDate: Date;
    returnDate?: Date;
    status: LoanStatus;
    fine?: number;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface LoanDocument extends Document, LoanInterface { }
export type LoanModelInterface = Model<LoanDocument>;

export interface PaginationInterface {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    pagination?: PaginationInterface;
    error?: string;
}