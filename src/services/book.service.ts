import { BookRepository } from "../repositories/book.repository";
import { AuthorRepository } from "../repositories/author.repository";
import { CategoryRepository } from "../repositories/category.repository";
import { CreateBookDto, UpdateBookDto, BookSearchDto } from "../utils/dto";
import { BookDocument, PaginationInterface, ApiResponse } from "../utils/library.interface";
import {
    ResourceNotFoundException,
    BadRequestException,
    ConflictException
} from "../utils/exceptions";

export class BookService {
    private bookRepo: BookRepository;
    private authorRepo: AuthorRepository;
    private categoryRepo: CategoryRepository;

    constructor() {
        this.bookRepo = new BookRepository();
        this.authorRepo = new AuthorRepository();
        this.categoryRepo = new CategoryRepository();
    }

    async createBook(bookData: CreateBookDto): Promise<ApiResponse<BookDocument>> {
        const author = await this.authorRepo.findById(bookData.author);
        if (!author) {
            throw new ResourceNotFoundException('Author', bookData.author);
        }

        const category = await this.categoryRepo.findById(bookData.category);
        if (!category) {
            throw new ResourceNotFoundException('Category', bookData.category);
        }

        const existingBook = await this.bookRepo.findByIsbn(bookData.isbn);
        if (existingBook) {
            throw new ConflictException('Book with this ISBN already exists');
        }

        if (bookData.totalCopies < 0) {
            throw new BadRequestException('Total copies cannot be negative');
        }

        const book = await this.bookRepo.create({
            ...bookData,
            availableCopies: bookData.totalCopies
        });

        return {
            success: true,
            message: 'Book created successfully',
            data: book
        };
    }

    async getBookById(id: string): Promise<ApiResponse<BookDocument>> {
        const book = await this.bookRepo.findOne({ _id: id, isDeleted: false });
        if (!book) {
            throw new ResourceNotFoundException('Book', id);
        }

        await book.populate('author category');

        return {
            success: true,
            data: book
        };
    }

    async searchBooks(searchParams: BookSearchDto): Promise<ApiResponse<BookDocument[]>> {
        const result = await this.bookRepo.searchBooks(searchParams);

        return {
            success: true,
            data: result.data,
            pagination: result.pagination
        };
    }

    async updateBook(id: string, updateData: UpdateBookDto): Promise<ApiResponse<BookDocument>> {
        const book = await this.bookRepo.findOne({ _id: id, isDeleted: false });
        if (!book) {
            throw new ResourceNotFoundException('Book', id);
        }

        if (updateData.author) {
            const author = await this.authorRepo.findById(updateData.author);
            if (!author) {
                throw new ResourceNotFoundException('Author', updateData.author);
            }
        }

        if (updateData.category) {
            const category = await this.categoryRepo.findById(updateData.category);
            if (!category) {
                throw new ResourceNotFoundException('Category', updateData.category);
            }
        }

        if (updateData.isbn && updateData.isbn !== book.isbn) {
            const existingBook = await this.bookRepo.findByIsbn(updateData.isbn);
            if (existingBook) {
                throw new ConflictException('Book with this ISBN already exists');
            }
        }

        if (updateData.totalCopies !== undefined) {
            if (updateData.totalCopies < 0) {
                throw new BadRequestException('Total copies cannot be negative');
            }

            const issuedCopies = book.totalCopies - book.availableCopies;
            const newAvailableCopies = updateData.totalCopies - issuedCopies;

            if (newAvailableCopies < 0) {
                throw new BadRequestException(
                    `Cannot reduce total copies below ${issuedCopies} (currently issued copies)`
                );
            }

            updateData = {
                ...updateData,
                availableCopies: newAvailableCopies
            } as any;
        }

        const updatedBook = await this.bookRepo.update(id, updateData);
        if (!updatedBook) {
            throw new ResourceNotFoundException('Book', id);
        }

        await updatedBook.populate('author category');

        return {
            success: true,
            message: 'Book updated successfully',
            data: updatedBook
        };
    }

    async deleteBook(id: string): Promise<ApiResponse<void>> {
        const book = await this.bookRepo.findOne({ _id: id, isDeleted: false });
        if (!book) {
            throw new ResourceNotFoundException('Book', id);
        }

        const issuedCopies = book.totalCopies - book.availableCopies;
        if (issuedCopies > 0) {
            throw new BadRequestException('Cannot delete book with active loans');
        }

        await this.bookRepo.softDelete(id);

        return {
            success: true,
            message: 'Book deleted successfully'
        };
    }

    async getBookByIsbn(isbn: string): Promise<BookDocument | null> {
        return await this.bookRepo.findByIsbn(isbn);
    }
}