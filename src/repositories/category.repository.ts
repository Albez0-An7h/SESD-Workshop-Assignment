import { BaseRepository } from "./base.repository";
import CategoryModel from "../models/category.model";
import { CategoryDocument } from "../utils/library.interface";

export class CategoryRepository extends BaseRepository<CategoryDocument> {
    constructor() {
        super(CategoryModel);
    }

    async findByName(name: string): Promise<CategoryDocument | null> {
        return await this.model.findOne({ name }).exec();
    }

    async existsByName(name: string): Promise<boolean> {
        return await this.exists({ name });
    }
}