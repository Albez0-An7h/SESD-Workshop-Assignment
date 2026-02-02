import { Request, Response } from 'express';
import { AuthorService } from '../services/author.service';
import { ErrorHandler } from '../middleware/error.middleware';
import { CreateAuthorDto, UpdateAuthorDto } from '../utils/dto';

export class AuthorController {
    private authorService: AuthorService;

    constructor() {
        this.authorService = new AuthorService();
    }

    createAuthor = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const authorData: CreateAuthorDto = req.body;
        const result = await this.authorService.createAuthor(authorData);
        res.status(201).json(result);
    });

    getAuthorById = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.authorService.getAuthorById(id as string);
        res.status(200).json(result);
    });

    getAllAuthors = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const pagination = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
        };
        const result = await this.authorService.getAllAuthors(pagination);
        res.status(200).json(result);
    });

    updateAuthor = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const updateData: UpdateAuthorDto = req.body;
        const result = await this.authorService.updateAuthor(id as string, updateData);
        res.status(200).json(result);
    });

    deleteAuthor = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.authorService.deleteAuthor(id as string);
        res.status(200).json(result);
    });
}