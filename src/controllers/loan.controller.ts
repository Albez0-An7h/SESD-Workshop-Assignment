import { Request, Response } from 'express';
import { LoanService } from '../services/loan.service';
import { ErrorHandler } from '../middleware/error.middleware';
import { CreateLoanDto, ReturnBookDto, LoanQueryDto } from '../utils/dto';

export class LoanController {
    private loanService: LoanService;

    constructor() {
        this.loanService = new LoanService();
    }

    issueBook = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const loanData: CreateLoanDto = req.body;
        const result = await this.loanService.issueBook(loanData);
        res.status(201).json(result);
    });

    returnBook = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const returnData: ReturnBookDto = req.body;
        const result = await this.loanService.returnBook(returnData);
        res.status(200).json(result);
    });

    getLoanById = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.loanService.getLoanById(id as string);
        res.status(200).json(result);
    });

    searchLoans = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const queryParams: LoanQueryDto = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
            userId: req.query.userId as string,
            bookId: req.query.bookId as string,
            status: req.query.status as string,
            overdue: req.query.overdue === 'true' ? true : req.query.overdue === 'false' ? false : undefined
        };

        const result = await this.loanService.searchLoans(queryParams);
        res.status(200).json(result);
    });

    getUserLoans = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { userId } = req.params;
        const result = await this.loanService.getActiveLoansForUser(userId as string);
        res.status(200).json(result);
    });

    getMyLoans = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const result = await this.loanService.getActiveLoansForUser(userId);
        res.status(200).json(result);
    });

    getOverdueLoans = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const result = await this.loanService.getOverdueLoans();
        res.status(200).json(result);
    });

    getLoanHistory = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { userId } = req.params;
        const pagination: LoanQueryDto = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
        };

        const result = await this.loanService.getLoanHistory(userId as string, pagination);
        res.status(200).json(result);
    });

    getMyLoanHistory = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const pagination: LoanQueryDto = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
        };

        const result = await this.loanService.getLoanHistory(userId, pagination);
        res.status(200).json(result);
    });

    calculateFine = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { loanId } = req.params;
        const result = await this.loanService.calculateFineForLoan(loanId as string);
        res.status(200).json(result);
    });

    
    issueBookselfBook = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { bookId, dueDate } = req.body;
        const userId = req.user!.userId;

        const loanData: CreateLoanDto = {
            userId,
            bookId,
            dueDate
        };

        const result = await this.loanService.issueBook(loanData);
        res.status(201).json(result);
    });
}