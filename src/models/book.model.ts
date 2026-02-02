import { model, Schema } from "mongoose";
import { BookDocument, BookModelInterface } from "../utils/library.interface";

const bookSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    isbn: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'Author',
        required: true
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    totalCopies: {
        type: Number,
        required: true,
        min: 0
    },
    availableCopies: {
        type: Number,
        required: true,
        min: 0
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    versionKey: false
});

bookSchema.set('toJSON', {
    transform: (doc, ret) => {
        const transformed: any = ret;
        transformed.id = transformed._id.toString();
        delete transformed._id;
        delete transformed.__v;
        return transformed;
    }
});


bookSchema.index({ title: 'text', isbn: 'text' });
bookSchema.index({ author: 1 });
bookSchema.index({ category: 1 });
bookSchema.index({ isDeleted: 1 });

const BookModel = model<BookDocument, BookModelInterface>('Book', bookSchema);

export default BookModel;