import { Document, Model, UpdateQuery } from "mongoose";
import { PaginationDto } from "../utils/dto";
import { PaginationInterface } from "../utils/library.interface";

export abstract class BaseRepository<T extends Document> {
    protected model: Model<T>;

    constructor(model: Model<T>) {
        this.model = model;
    }

    async create(data: any): Promise<T> {
        const document = new this.model(data);
        return await document.save();
    }

    async findById(id: string): Promise<T | null> {
        return await this.model.findById(id).exec();
    }

    async findOne(filter: any = {}): Promise<T | null> {
        return await this.model.findOne(filter).exec();
    }

    async find(filter: any = {}): Promise<T[]> {
        return await this.model.find(filter).exec();
    }

    async findWithPagination(
        filter: any = {},
        pagination: PaginationDto = {},
        sort: any = { createdAt: -1 },
        populate?: string[]
    ): Promise<{ data: T[]; pagination: PaginationInterface }> {
        const page = Math.max(1, pagination.page || 1);
        const limit = Math.max(1, Math.min(100, pagination.limit || 10));
        const skip = (page - 1) * limit;

        let query = this.model.find(filter).sort(sort).skip(skip).limit(limit);

        if (populate) {
            populate.forEach(field => {
                query = query.populate(field);
            });
        }

        const [data, total] = await Promise.all([
            query.exec(),
            this.model.countDocuments(filter)
        ]);

        return {
            data,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    async update(id: string, data: UpdateQuery<T>): Promise<T | null> {
        return await this.model.findByIdAndUpdate(
            id,
            { ...data, updatedAt: new Date() },
            { new: true }
        ).exec();
    }

    async delete(id: string): Promise<T | null> {
        return await this.model.findByIdAndDelete(id).exec();
    }

    async count(filter: any = {}): Promise<number> {
        return await this.model.countDocuments(filter);
    }

    async exists(filter: any): Promise<boolean> {
        const count = await this.model.countDocuments(filter);
        return count > 0;
    }
}