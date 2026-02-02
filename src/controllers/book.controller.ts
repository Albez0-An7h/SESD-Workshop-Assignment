import { Request, Response } from 'express';
import { BookService } from '../services/book.service';
import { ErrorHandler } from '../middleware/error.middleware';
import { CreateBookDto, UpdateBookDto, BookSearchDto } from '../utils/dto';

export class BookController {
    private bookSvc: BookService;

    constructor() {
        this.bookSvc = new BookService();
    }

    createBook = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const bookData: CreateBookDto = req.body;
        const result = await this.bookSvc.createBook(bookData);
        res.status(201).json(result);
    });

    getBookById = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.bookSvc.getBookById(id as string);
        res.status(200).json(result);
    });

    searchBooks = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const searchParams: BookSearchDto = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
            search: req.query.search as string,
            author: req.query.author as string,
            category: req.query.category as string,
            available: req.query.available === 'true' ? true : req.query.available === 'false' ? false : undefined,
            sortBy: req.query.sortBy as 'title' | 'createdAt' | 'author',
            sortOrder: req.query.sortOrder as any
        };

        const result = await this.bookSvc.searchBooks(searchParams);
        res.status(200).json(result);
    });

    updateBook = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const updateData: UpdateBookDto = req.body;
        const result = await this.bookSvc.updateBook(id as string, updateData);
        res.status(200).json(result);
    });

    deleteBook = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.bookSvc.deleteBook(id as string);
        res.status(200).json(result);
    });

    getBookByIsbn = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { isbn } = req.params;
        const book = await this.bookSvc.getBookByIsbn(isbn as string);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
                error: 'Book with this ISBN not found'
            });
        }

        await book.populate('author category');

        res.status(200).json({
            success: true,
            data: book
        });
    });
}