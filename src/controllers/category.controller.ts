import { Request, Response } from 'express';
import { CategoryService } from '../services/category.service';
import { ErrorHandler } from '../middleware/error.middleware';
import { CreateCategoryDto, UpdateCategoryDto } from '../utils/dto';

export class CategoryController {
    private categoryService: CategoryService;

    constructor() {
        this.categoryService = new CategoryService();
    }

    createCategory = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const categoryData: CreateCategoryDto = req.body;
        const result = await this.categoryService.createCategory(categoryData);
        res.status(201).json(result);
    });

    getCategoryById = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.categoryService.getCategoryById(id as string);
        res.status(200).json(result);
    });

    getAllCategories = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const pagination = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
        };
        const result = await this.categoryService.getAllCategories(pagination);
        res.status(200).json(result);
    });

    updateCategory = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const updateData: UpdateCategoryDto = req.body;
        const result = await this.categoryService.updateCategory(id as string, updateData);
        res.status(200).json(result);
    });

    deleteCategory = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.categoryService.deleteCategory(id as string);
        res.status(200).json(result);
    });
}