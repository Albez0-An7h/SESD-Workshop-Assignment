import { AuthorRepository } from "../repositories/author.repository";
import { CreateAuthorDto, UpdateAuthorDto, PaginationDto } from "../utils/dto";
import { AuthorDocument, PaginationInterface, ApiResponse } from "../utils/library.interface";
import {
    ResourceNotFoundException,
    ConflictException
} from "../utils/exceptions";

export class AuthorService {
    private authorRepository: AuthorRepository;

    constructor() {
        this.authorRepository = new AuthorRepository();
    }

    async createAuthor(authorData: CreateAuthorDto): Promise<ApiResponse<AuthorDocument>> {

        const existingAuthor = await this.authorRepository.findByName(authorData.name);
        if (existingAuthor) {
            throw new ConflictException('Author with this name already exists');
        }

        const author = await this.authorRepository.create(authorData);

        return {
            success: true,
            message: 'Author created successfully',
            data: author
        };
    }

    async getAuthorById(id: string): Promise<ApiResponse<AuthorDocument>> {
        const author = await this.authorRepository.findById(id);
        if (!author) {
            throw new ResourceNotFoundException('Author', id);
        }

        return {
            success: true,
            data: author
        };
    }

    async getAllAuthors(pagination: PaginationDto): Promise<ApiResponse<AuthorDocument[]>> {
        const result = await this.authorRepository.findWithPagination({}, pagination);

        return {
            success: true,
            data: result.data,
            pagination: result.pagination
        };
    }

    async updateAuthor(id: string, updateData: UpdateAuthorDto): Promise<ApiResponse<AuthorDocument>> {
        const author = await this.authorRepository.findById(id);
        if (!author) {
            throw new ResourceNotFoundException('Author', id);
        }

        if (updateData.name && updateData.name !== author.name) {
            const existingAuthor = await this.authorRepository.findByName(updateData.name);
            if (existingAuthor) {
                throw new ConflictException('Author with this name already exists');
            }
        }

        const updatedAuthor = await this.authorRepository.update(id, updateData);
        if (!updatedAuthor) {
            throw new ResourceNotFoundException('Author', id);
        }

        return {
            success: true,
            message: 'Author updated successfully',
            data: updatedAuthor
        };
    }

    async deleteAuthor(id: string): Promise<ApiResponse<void>> {
        const author = await this.authorRepository.findById(id);
        if (!author) {
            throw new ResourceNotFoundException('Author', id);
        }

        await this.authorRepository.delete(id);

        return {
            success: true,
            message: 'Author deleted successfully'
        };
    }
}