import { Router } from 'express';
import { Routes } from '../utils/route.Interface';
import { BookController } from '../controllers/book.controller';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { ValidationMiddleware } from '../middleware/validation.middleware';
import { UserRole } from '../utils/enums';

export class BookRoutes implements Routes {
    public path = '/api/books';
    public router = Router();
    private bookController = new BookController();
    private authMiddleware = new AuthMiddleware();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            '/',
            ValidationMiddleware.validatePagination,
            this.bookController.searchBooks
        );

        this.router.get(
            '/isbn/:isbn',
            this.bookController.getBookByIsbn
        );

        this.router.get(
            '/:id',
            ValidationMiddleware.validateObjectId('id'),
            this.bookController.getBookById
        );

        this.router.post(
            '/',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateRequiredFields(['title', 'isbn', 'author', 'category', 'totalCopies']),
            ValidationMiddleware.validateISBN,
            ValidationMiddleware.validateNumeric(['totalCopies']),
            ValidationMiddleware.sanitizeStrings(['title', 'isbn']),
            this.bookController.createBook
        );

        this.router.put(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            ValidationMiddleware.validateISBN,
            ValidationMiddleware.validateNumeric(['totalCopies']),
            ValidationMiddleware.sanitizeStrings(['title', 'isbn']),
            this.bookController.updateBook
        );

        this.router.delete(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            this.bookController.deleteBook
        );
    }
}