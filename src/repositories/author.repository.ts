import { BaseRepository } from "./base.repository";
import AuthorModel from "../models/author.model";
import { AuthorDocument } from "../utils/library.interface";

export class AuthorRepository extends BaseRepository<AuthorDocument> {
    constructor() {
        super(AuthorModel);
    }

    async findByName(name: string): Promise<AuthorDocument | null> {
        return await this.model.findOne({ name }).exec();
    }

    async existsByName(name: string): Promise<boolean> {
        return await this.exists({ name });
    }
}