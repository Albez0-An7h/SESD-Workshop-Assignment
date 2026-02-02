import { LoanRepository } from "../repositories/loan.repository";
import { BookRepository } from "../repositories/book.repository";
import { UserRepository } from "../repositories/user.repository";
import { CreateLoanDto, ReturnBookDto, LoanQueryDto } from "../utils/dto";
import { LoanDocument, PaginationInterface, ApiResponse } from "../utils/library.interface";
import { LoanStatus } from "../utils/enums";
import {
    ResourceNotFoundException,
    BadRequestException,
    ConflictException
} from "../utils/exceptions";

export class LoanService {
    private loanRepository: LoanRepository;
    private bookRepository: BookRepository;
    private userRepository: UserRepository;
    private readonly loanDays = 14;
    private readonly dailyFine = 5;

    constructor() {
        this.loanRepository = new LoanRepository();
        this.bookRepository = new BookRepository();
        this.userRepository = new UserRepository();
    }

    async issueBook(loanData: CreateLoanDto): Promise<ApiResponse<LoanDocument>> {
        const user = await this.userRepository.findById(loanData.userId);
        if (!user) {
            throw new ResourceNotFoundException('User', loanData.userId);
        }

        const book = await this.bookRepository.findOne({
            _id: loanData.bookId,
            isDeleted: false
        });
        if (!book) {
            throw new ResourceNotFoundException('Book', loanData.bookId);
        }

        if (book.availableCopies <= 0) {
            throw new BadRequestException('Book is not available for loan');
        }

        
        const existingLoan = await this.loanRepository.findActiveLoanByUserAndBook(
            loanData.userId,
            loanData.bookId
        );
        if (existingLoan) {
            throw new ConflictException('User already has this book on loan');
        }

        
        const issueDate = new Date();
        const dueDate = loanData.dueDate || new Date(issueDate.getTime() + (this.loanDays * 24 * 60 * 60 * 1000));


        const loan = await this.loanRepository.create({
            userId: loanData.userId,
            bookId: loanData.bookId,
            issueDate,
            dueDate,
            status: LoanStatus.ACTIVE
        });

        
        await this.bookRepository.decrementAvailableCopies(loanData.bookId);

        
        await loan.populate('userId bookId');

        return {
            success: true,
            message: 'Book issued successfully',
            data: loan
        };
    }

    async returnBook(returnData: ReturnBookDto): Promise<ApiResponse<LoanDocument>> {
        
        const loan = await this.loanRepository.findById(returnData.loanId);
        if (!loan) {
            throw new ResourceNotFoundException('Loan', returnData.loanId);
        }

        if (loan.status !== LoanStatus.ACTIVE) {
            throw new BadRequestException('Loan is not active');
        }

        const returnDate = returnData.returnDate || new Date();

        
        let fine = 0;
        if (returnDate > loan.dueDate) {
            const daysLate = Math.ceil(
                (returnDate.getTime() - loan.dueDate.getTime()) / (1000 * 60 * 60 * 24)
            );
            fine = daysLate * this.dailyFine;
        }

        const updatedLoan = await this.loanRepository.update(returnData.loanId, {
            status: LoanStatus.RETURNED,
            returnDate,
            fine
        });

        if (!updatedLoan) {
            throw new ResourceNotFoundException('Loan', returnData.loanId);
        }

        
        await this.bookRepository.incrementAvailableCopies(loan.bookId.toString());

        
        await updatedLoan.populate('userId bookId');

        return {
            success: true,
            message: fine > 0 ? `Book returned successfully. Fine: $${fine}` : 'Book returned successfully',
            data: updatedLoan
        };
    }

    async getLoanById(id: string): Promise<ApiResponse<LoanDocument>> {
        const loan = await this.loanRepository.findById(id);
        if (!loan) {
            throw new ResourceNotFoundException('Loan', id);
        }


        await loan.populate('userId bookId');

        return {
            success: true,
            data: loan
        };
    }

    async searchLoans(queryParams: LoanQueryDto): Promise<ApiResponse<LoanDocument[]>> {
        const result = await this.loanRepository.searchLoans(queryParams);

        return {
            success: true,
            data: result.data,
            pagination: result.pagination
        };
    }

    async getActiveLoansForUser(userId: string): Promise<ApiResponse<LoanDocument[]>> {
        
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new ResourceNotFoundException('User', userId);
        }

        const loans = await this.loanRepository.findActiveLoansForUser(userId);

        return {
            success: true,
            data: loans
        };
    }

    async getOverdueLoans(): Promise<ApiResponse<LoanDocument[]>> {
        const overdueLoans = await this.loanRepository.findOverdueLoans();

        
        const updatedLoans = await Promise.all(
            overdueLoans.map(async (loan) => {
                const fine = await this.loanRepository.calculateFine(loan._id.toString(), this.dailyFine);

                return await this.loanRepository.update(loan._id.toString(), {
                    status: LoanStatus.OVERDUE,
                    fine
                });
            })
        );

        return {
            success: true,
            data: updatedLoans.filter(loan => loan !== null) as LoanDocument[]
        };
    }

    async getLoanHistory(userId: string, pagination: LoanQueryDto): Promise<ApiResponse<LoanDocument[]>> {
        
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new ResourceNotFoundException('User', userId);
        }

        const queryParams = {
            ...pagination,
            userId
        };

        const result = await this.loanRepository.searchLoans(queryParams);

        return {
            success: true,
            data: result.data,
            pagination: result.pagination
        };
    }

    async calculateFineForLoan(loanId: string): Promise<ApiResponse<{ fine: number }>> {
        const loan = await this.loanRepository.findById(loanId);
        if (!loan) {
            throw new ResourceNotFoundException('Loan', loanId);
        }

        const fine = await this.loanRepository.calculateFine(loanId, this.dailyFine);

        return {
            success: true,
            data: { fine }
        };
    }
}