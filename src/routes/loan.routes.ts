import { Router } from 'express';
import { Routes } from '../utils/route.Interface';
import { LoanController } from '../controllers/loan.controller';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { ValidationMiddleware } from '../middleware/validation.middleware';
import { UserRole } from '../utils/enums';

export class LoanRoutes implements Routes {
    public path = '/api/loans';
    public router = Router();
    private loanController = new LoanController();
    private authMiddleware = new AuthMiddleware();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {

        this.router.post(
            '/issue',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.MEMBER, UserRole.ADMIN]),
            ValidationMiddleware.validateRequiredFields(['bookId']),
            ValidationMiddleware.validateDate(['dueDate']),
            this.loanController.issueBookselfBook
        );

        this.router.get(
            '/my-loans',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.MEMBER, UserRole.ADMIN]),
            this.loanController.getMyLoans
        );

        this.router.get(
            '/my-history',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.MEMBER, UserRole.ADMIN]),
            ValidationMiddleware.validatePagination,
            this.loanController.getMyLoanHistory
        );


        this.router.post(
            '/admin/issue',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateRequiredFields(['userId', 'bookId']),
            ValidationMiddleware.validateDate(['dueDate']),
            this.loanController.issueBook
        );

        this.router.post(
            '/return',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateRequiredFields(['loanId']),
            ValidationMiddleware.validateDate(['returnDate']),
            this.loanController.returnBook
        );

        this.router.get(
            '/',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validatePagination,
            this.loanController.searchLoans
        );

        this.router.get(
            '/overdue',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            this.loanController.getOverdueLoans
        );

        this.router.get(
            '/user/:userId',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('userId'),
            this.loanController.getUserLoans
        );

        this.router.get(
            '/history/:userId',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('userId'),
            ValidationMiddleware.validatePagination,
            this.loanController.getLoanHistory
        );

        this.router.get(
            '/:id',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            this.loanController.getLoanById
        );

        this.router.get(
            '/:loanId/fine',
            this.authMiddleware.authenticate,
            this.authMiddleware.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('loanId'),
            this.loanController.calculateFine
        );
    }
}