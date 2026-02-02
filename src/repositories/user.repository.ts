import { BaseRepository } from "./base.repository";
import UserModel from "../models/user.model";
import { UserDocument } from "../utils/library.interface";

export class UserRepository extends BaseRepository<UserDocument> {
    constructor() {
        super(UserModel);
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return await this.model.findOne({ email }).exec();
    }

    async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
        return await this.model.findOne({ email }).select('+password').exec();
    }

    async existsByEmail(email: string): Promise<boolean> {
        return await this.exists({ email });
    }
}