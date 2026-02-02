import { Router } from 'express';
import { Routes } from '../utils/route.Interface';

export class ApiDocRoutes implements Routes {
    public path = '/api';
    public router = Router();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get('/', (req, res) => {
            res.json({
                message: 'Library Management System API',
                version: '1.0.0',
                documentation: {
                    authentication: {
                        description: 'JWT-based authentication. Include Bearer token in Authorization header.',
                        endpoints: {
                            'POST /api/users/register': 'Register new user',
                            'POST /api/users/login': 'Login user'
                        }
                    },
                    endpoints: {
                        users: {
                            'GET /api/users/profile': 'Get current user profile',
                            'PUT /api/users/profile': 'Update current user profile',
                            'GET /api/users': 'Get all users (Admin only)',
                            'GET /api/users/:id': 'Get user by ID (Admin only)',
                            'PUT /api/users/:id': 'Update user (Admin only)',
                            'DELETE /api/users/:id': 'Delete user (Admin only)'
                        },
                        authors: {
                            'GET /api/authors': 'Get all authors',
                            'GET /api/authors/:id': 'Get author by ID',
                            'POST /api/authors': 'Create author (Admin only)',
                            'PUT /api/authors/:id': 'Update author (Admin only)',
                            'DELETE /api/authors/:id': 'Delete author (Admin only)'
                        },
                        categories: {
                            'GET /api/categories': 'Get all categories',
                            'GET /api/categories/:id': 'Get category by ID',
                            'POST /api/categories': 'Create category (Admin only)',
                            'PUT /api/categories/:id': 'Update category (Admin only)',
                            'DELETE /api/categories/:id': 'Delete category (Admin only)'
                        },
                        books: {
                            'GET /api/books': 'Search books with filters',
                            'GET /api/books/:id': 'Get book by ID',
                            'GET /api/books/isbn/:isbn': 'Get book by ISBN',
                            'POST /api/books': 'Create book (Admin only)',
                            'PUT /api/books/:id': 'Update book (Admin only)',
                            'DELETE /api/books/:id': 'Delete book (Admin only)'
                        },
                        loans: {
                            'POST /api/loans/issue': 'Issue book to current user',
                            'GET /api/loans/my-loans': 'Get current user active loans',
                            'GET /api/loans/my-history': 'Get current user loan history',
                            'POST /api/loans/admin/issue': 'Issue book (Admin only)',
                            'POST /api/loans/return': 'Return book (Admin only)',
                            'GET /api/loans': 'Search all loans (Admin only)',
                            'GET /api/loans/overdue': 'Get overdue loans (Admin only)',
                            'GET /api/loans/:id': 'Get loan by ID (Admin only)'
                        }
                    },
                    queryParameters: {
                        pagination: {
                            page: 'Page number (default: 1)',
                            limit: 'Items per page (default: 10, max: 100)'
                        },
                        bookSearch: {
                            search: 'Search in title, ISBN',
                            author: 'Filter by author ID',
                            category: 'Filter by category ID',
                            available: 'Filter by availability (true/false)',
                            sortBy: 'Sort by (title, createdAt, author)',
                            sortOrder: 'Sort order (asc, desc)'
                        }
                    },
                    roles: {
                        ADMIN: 'Full access to all resources',
                        MEMBER: 'Can read books, issue/return books for themselves'
                    }
                }
            });
        });


        this.router.get('/health', (req, res) => {
            res.json({
                status: 'OK',
                timestamp: new Date().toISOString(),
                environment: 'development'
            });
        });
    }
}