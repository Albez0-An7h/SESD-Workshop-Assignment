import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { ErrorHandler } from '../middleware/error.middleware';
import { CreateUserDto, UpdateUserDto, LoginDto } from '../utils/dto';

export class UserController {
    private userSvc: UserService;

    constructor() {
        this.userSvc = new UserService();
    }

    createUser = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const userData: CreateUserDto = req.body;
        const result = await this.userSvc.createUser(userData);
        res.status(201).json(result);
    });

    getUserById = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.userSvc.getUserById(id as string);
        res.status(200).json(result);
    });

    getAllUsers = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const pagination = {
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
        };
        const result = await this.userSvc.getAllUsers(pagination);
        res.status(200).json(result);
    });

    updateUser = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const updateData: UpdateUserDto = req.body;
        const result = await this.userSvc.updateUser(id as string, updateData);
        res.status(200).json(result);
    });

    deleteUser = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await this.userSvc.deleteUser(id as string);
        res.status(200).json(result);
    });

    login = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const loginData: LoginDto = req.body;
        const result = await this.userSvc.login(loginData);
        res.status(200).json(result); // good to go
    });

    getProfile = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const result = await this.userSvc.getUserById(userId);
        res.status(200).json(result);
    });

    updateProfile = ErrorHandler.asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const updateData: UpdateUserDto = req.body;
        const result = await this.userSvc.updateUser(userId, updateData);
        res.status(200).json(result);
    });
}