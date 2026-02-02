import { Router } from 'express';
import { Routes } from '../utils/route.Interface';
import { AuthorController } from '../controllers/author.controller';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { ValidationMiddleware } from '../middleware/validation.middleware';
import { UserRole } from '../utils/enums';

export class AuthorRoutes implements Routes {
    public path = '/api/authors';
    public router = Router();
    private authorController = new AuthorController();
    private authMiddleware = new AuthMiddleware();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        // Public read routes
        this.router.get(
            '/',
            ValidationMiddleware.validatePagination,
            this.authorController.getAllAuthors
        );

        this.router.get(
            '/:id',
            ValidationMiddleware.validateObjectId('id'),
            this.authorController.getAuthorById
        );

        this.router.post(
            '/',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateRequiredFields(['name']),
            ValidationMiddleware.sanitizeStrings(['name']),
            this.authorController.createAuthor
        );

        this.router.put(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            ValidationMiddleware.sanitizeStrings(['name']),
            this.authorController.updateAuthor
        );

        this.router.delete(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            this.authorController.deleteAuthor
        );
    }
}