import { model, Schema } from "mongoose";
import { UserDocument, UserModelInterface } from "../utils/library.interface";
import { UserRole } from "../utils/enums";

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: Object.values(UserRole),
        default: UserRole.MEMBER
    }
}, {
    timestamps: true,
    versionKey: false
});

userSchema.set('toJSON', {
    transform: (doc, ret) => {
        const transformed: any = ret;
        transformed.id = transformed._id.toString();
        delete transformed._id;
        delete transformed.password;
        delete transformed.__v;
        return transformed;
    }
});

const UserModel = model<UserDocument, UserModelInterface>('User', userSchema);

export default UserModel;