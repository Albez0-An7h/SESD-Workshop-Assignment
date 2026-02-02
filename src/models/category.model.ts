import { model, Schema } from "mongoose";
import { CategoryDocument, CategoryModelInterface } from "../utils/library.interface";

const categorySchema = new Schema({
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

categorySchema.set('toJSON', {
    transform: (doc, ret) => {
        const transformed: any = ret;
        transformed.id = transformed._id.toString();
        delete transformed._id;
        delete transformed.__v;
        return transformed;
    }
});

const CategoryModel = model<CategoryDocument, CategoryModelInterface>('Category', categorySchema);

export default CategoryModel;