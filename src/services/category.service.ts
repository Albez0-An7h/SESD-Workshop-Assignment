import { CategoryRepository } from "../repositories/category.repository";
import { CreateCategoryDto, UpdateCategoryDto, PaginationDto } from "../utils/dto";
import { CategoryDocument, PaginationInterface, ApiResponse } from "../utils/library.interface";
import {
    ResourceNotFoundException,
    ConflictException
} from "../utils/exceptions";

export class CategoryService {
    private categoryRepository: CategoryRepository;

    constructor() {
        this.categoryRepository = new CategoryRepository();
    }

    async createCategory(categoryData: CreateCategoryDto): Promise<ApiResponse<CategoryDocument>> {

        const existingCategory = await this.categoryRepository.findByName(categoryData.name);
        if (existingCategory) {
            throw new ConflictException('Category with this name already exists');
        }

        const category = await this.categoryRepository.create(categoryData);

        return {
            success: true,
            message: 'Category created successfully',
            data: category
        };
    }

    async getCategoryById(id: string): Promise<ApiResponse<CategoryDocument>> {
        const category = await this.categoryRepository.findById(id);
        if (!category) {
            throw new ResourceNotFoundException('Category', id);
        }

        return {
            success: true,
            data: category
        };
    }

    async getAllCategories(pagination: PaginationDto): Promise<ApiResponse<CategoryDocument[]>> {
        const result = await this.categoryRepository.findWithPagination({}, pagination);

        return {
            success: true,
            data: result.data,
            pagination: result.pagination
        };
    }

    async updateCategory(id: string, updateData: UpdateCategoryDto): Promise<ApiResponse<CategoryDocument>> {
        const category = await this.categoryRepository.findById(id);
        if (!category) {
            throw new ResourceNotFoundException('Category', id);
        }

        if (updateData.name && updateData.name !== category.name) {
            const existingCategory = await this.categoryRepository.findByName(updateData.name);
            if (existingCategory) {
                throw new ConflictException('Category with this name already exists');
            }
        }

        const updatedCategory = await this.categoryRepository.update(id, updateData);
        if (!updatedCategory) {
            throw new ResourceNotFoundException('Category', id);
        }

        return {
            success: true,
            message: 'Category updated successfully',
            data: updatedCategory
        };
    }

    async deleteCategory(id: string): Promise<ApiResponse<void>> {
        const category = await this.categoryRepository.findById(id);
        if (!category) {
            throw new ResourceNotFoundException('Category', id);
        }

        await this.categoryRepository.delete(id);

        return {
            success: true,
            message: 'Category deleted successfully'
        };
    }
}