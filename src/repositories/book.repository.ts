import { BaseRepository } from "./base.repository";
import BookModel from "../models/book.model";
import { BookDocument, PaginationInterface } from "../utils/library.interface";
import { BookSearchDto } from "../utils/dto";
import { SortOrder } from "../utils/enums";

export class BookRepository extends BaseRepository<BookDocument> {
    constructor() {
        super(BookModel);
    }

    async findByIsbn(isbn: string): Promise<BookDocument | null> {
        return await this.model.findOne({ isbn, isDeleted: false }).exec();
    }

    async existsByIsbn(isbn: string): Promise<boolean> {
        return await this.exists({ isbn, isDeleted: false });
    }

    async findActiveBooks(): Promise<BookDocument[]> {
        return await this.model.find({ isDeleted: false })
            .populate('author')
            .populate('category')
            .exec();
    }

    async searchBooks(searchParams: BookSearchDto): Promise<{ data: BookDocument[]; pagination: PaginationInterface }> {
        const {
            page = 1,
            limit = 10,
            search,
            author,
            category,
            available,
            sortBy = 'createdAt',
            sortOrder = SortOrder.DESC
        } = searchParams;

        const filter: any = { isDeleted: false };

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { isbn: { $regex: search, $options: 'i' } }
            ];
        }

        if (author) {
            filter.author = author;
        }

        if (category) {
            filter.category = category;
        }

        if (available !== undefined) {
            if (available) {
                filter.availableCopies = { $gt: 0 };
            } else {
                filter.availableCopies = 0;
            }
        }

        const sort: any = {};
        sort[sortBy] = sortOrder === SortOrder.ASC ? 1 : -1;

        return await this.findWithPagination(
            filter,
            { page, limit },
            sort,
            ['author', 'category']
        );
    }

    async softDelete(id: string): Promise<BookDocument | null> {
        return await this.model.findByIdAndUpdate(
            id,
            { isDeleted: true, updatedAt: new Date() },
            { new: true }
        ).exec();
    }

    async decrementAvailableCopies(id: string): Promise<BookDocument | null> {
        return await this.model.findByIdAndUpdate(
            id,
            {
                $inc: { availableCopies: -1 },
                updatedAt: new Date()
            },
            { new: true }
        ).exec();
    }

    async incrementAvailableCopies(id: string): Promise<BookDocument | null> {
        return await this.model.findByIdAndUpdate(
            id,
            {
                $inc: { availableCopies: 1 },
                updatedAt: new Date()
            },
            { new: true }
        ).exec();
    }
}