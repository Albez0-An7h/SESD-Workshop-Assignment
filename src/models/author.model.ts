import { model, Schema } from "mongoose";
import { AuthorDocument, AuthorModelInterface } from "../utils/library.interface";

const authorSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    }
}, {
    timestamps: true,
    versionKey: false
});

authorSchema.set('toJSON', {
    transform: (doc, ret) => {
        const transformed: any = ret;
        transformed.id = transformed._id.toString();
        delete transformed._id;
        delete transformed.__v;
        return transformed;
    }
});

const AuthorModel = model<AuthorDocument, AuthorModelInterface>('Author', authorSchema);

export default AuthorModel;