import { BaseRepository } from "./base.repository";
import LoanModel from "../models/loan.model";
import { LoanDocument, PaginationInterface } from "../utils/library.interface";
import { LoanQueryDto } from "../utils/dto";
import { LoanStatus } from "../utils/enums";

export class LoanRepository extends BaseRepository<LoanDocument> {
    constructor() {
        super(LoanModel);
    }

    async findActiveLoansForUser(userId: string): Promise<LoanDocument[]> {
        return await this.model.find({
            userId,
            status: LoanStatus.ACTIVE
        })
            .populate('bookId')
            .exec();
    }

    async findActiveLoansForBook(bookId: string): Promise<LoanDocument[]> {
        return await this.model.find({
            bookId,
            status: LoanStatus.ACTIVE
        })
            .populate('userId')
            .exec();
    }

    async findActiveLoanByUserAndBook(userId: string, bookId: string): Promise<LoanDocument | null> {
        return await this.model.findOne({
            userId,
            bookId,
            status: LoanStatus.ACTIVE
        }).exec();
    }

    async findOverdueLoans(): Promise<LoanDocument[]> {
        const today = new Date();
        return await this.model.find({
            status: LoanStatus.ACTIVE,
            dueDate: { $lt: today }
        })
            .populate('userId')
            .populate('bookId')
            .exec();
    }

    async searchLoans(queryParams: LoanQueryDto): Promise<{ data: LoanDocument[]; pagination: PaginationInterface }> {
        const {
            page = 1,
            limit = 10,
            userId,
            bookId,
            status,
            overdue
        } = queryParams;

        const filter: any = {};

        if (userId) {
            filter.userId = userId;
        }

        if (bookId) {
            filter.bookId = bookId;
        }

        if (status) {
            filter.status = status;
        }

        if (overdue !== undefined && overdue) {
            filter.status = LoanStatus.ACTIVE;
            filter.dueDate = { $lt: new Date() };
        }

        const sort = { createdAt: -1 };

        return await this.findWithPagination(
            filter,
            { page, limit },
            sort,
            ['userId', 'bookId']
        );
    }

    async updateLoanStatus(id: string, status: LoanStatus, returnDate?: Date): Promise<LoanDocument | null> {
        const updateData: any = { status, updatedAt: new Date() };

        if (returnDate) {
            updateData.returnDate = returnDate;
        }

        return await this.model.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        ).exec();
    }

    async calculateFine(loanId: string, finePerDay: number = 5): Promise<number> {
        const loan = await this.findById(loanId);
        if (!loan || loan.status !== LoanStatus.ACTIVE) {
            return 0;
        }

        const today = new Date();
        if (loan.dueDate >= today) {
            return 0;
        }

        const overdueDays = Math.ceil((today.getTime() - loan.dueDate.getTime()) / (1000 * 60 * 60 * 24));
        return overdueDays * finePerDay;
    }

    async updateFine(id: string, fine: number): Promise<LoanDocument | null> {
        return await this.model.findByIdAndUpdate(
            id,
            { fine, updatedAt: new Date() },
            { new: true }
        ).exec();
    }
}