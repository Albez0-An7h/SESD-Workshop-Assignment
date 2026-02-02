import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repository";
import { CreateUserDto, UpdateUserDto, LoginDto, PaginationDto } from "../utils/dto";
import { UserDocument, PaginationInterface, ApiResponse } from "../utils/library.interface";
import {
    ResourceNotFoundException,
    BadRequestException,
    ConflictException,
    UnauthorizedException
} from "../utils/exceptions";
import { UserRole } from "../utils/enums";

export class UserService {
    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }

    async createUser(userData: CreateUserDto): Promise<ApiResponse<UserDocument>> {
        const existingUser = await this.userRepository.findByEmail(userData.email);
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(userData.password, 12);

        const user = await this.userRepository.create({
            ...userData,
            password: hashedPassword,
            role: userData.role || UserRole.MEMBER
        });

        return {
            success: true,
            message: 'User created successfully',
            data: user
        };
    }

    async getUserById(id: string): Promise<ApiResponse<UserDocument>> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new ResourceNotFoundException('User', id);
        }

        return {
            success: true,
            data: user
        };
    }

    async getAllUsers(pagination: PaginationDto): Promise<ApiResponse<UserDocument[]>> {
        const result = await this.userRepository.findWithPagination({}, pagination);

        return {
            success: true,
            data: result.data,
            pagination: result.pagination
        };
    }

    async updateUser(id: string, updateData: UpdateUserDto): Promise<ApiResponse<UserDocument>> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new ResourceNotFoundException('User', id);
        }

        if (updateData.email && updateData.email !== user.email) {
            const existingUser = await this.userRepository.findByEmail(updateData.email);
            if (existingUser) {
                throw new ConflictException('User with this email already exists');
            }
        }

        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 12);
        }

        const updatedUser = await this.userRepository.update(id, updateData);
        if (!updatedUser) {
            throw new ResourceNotFoundException('User', id);
        }

        return {
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        };
    }

    async deleteUser(id: string): Promise<ApiResponse<void>> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new ResourceNotFoundException('User', id);
        }

        await this.userRepository.delete(id);

        return {
            success: true,
            message: 'User deleted successfully'
        };
    }

    async login(loginData: LoginDto): Promise<ApiResponse<{ user: UserDocument; token: string }>> {
        // try to find user by email (need password field this time)
        const user = await this.userRepository.findByEmailWithPassword(loginData.email);
        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET || 'fallback-secret'
        );

        const userResponse = user.toJSON();

        return {
            success: true,
            message: 'Login successful',
            data: {
                user: userResponse as UserDocument,
                token
            }
        };
    }

    async getUserByEmail(email: string): Promise<UserDocument | null> {
        return await this.userRepository.findByEmail(email);
    }
}