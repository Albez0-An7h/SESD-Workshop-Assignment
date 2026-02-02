import { Router } from 'express';
import { Routes } from '../utils/route.Interface';
import { CategoryController } from '../controllers/category.controller';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { ValidationMiddleware } from '../middleware/validation.middleware';
import { UserRole } from '../utils/enums';

export class CategoryRoutes implements Routes {
    public path = '/api/categories';
    public router = Router();
    private categoryController = new CategoryController();
    private authMiddleware = new AuthMiddleware();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        // Public read routes
        this.router.get(
            '/',
            ValidationMiddleware.validatePagination,
            this.categoryController.getAllCategories
        );

        this.router.get(
            '/:id',
            ValidationMiddleware.validateObjectId('id'),
            this.categoryController.getCategoryById
        );

        this.router.post(
            '/',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateRequiredFields(['name']),
            ValidationMiddleware.sanitizeStrings(['name']),
            this.categoryController.createCategory
        );

        this.router.put(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            ValidationMiddleware.sanitizeStrings(['name']),
            this.categoryController.updateCategory
        );

        this.router.delete(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            this.categoryController.deleteCategory
        );
    }
}