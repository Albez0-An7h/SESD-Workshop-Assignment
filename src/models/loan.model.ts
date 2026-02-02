import { model, Schema } from "mongoose";
import { LoanDocument, LoanModelInterface } from "../utils/library.interface";
import { LoanStatus } from "../utils/enums";

const loanSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bookId: {
        type: Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    issueDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    dueDate: {
        type: Date,
        required: true
    },
    returnDate: {
        type: Date
    },
    status: {
        type: String,
        enum: Object.values(LoanStatus),
        default: LoanStatus.ACTIVE
    },
    fine: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true,
    versionKey: false
});

loanSchema.set('toJSON', {
    transform: (doc, ret) => {
        const transformed: any = ret;
        transformed.id = transformed._id.toString();
        delete transformed._id;
        delete transformed.__v;
        return transformed;
    }
});


loanSchema.index({ userId: 1 });
loanSchema.index({ bookId: 1 });
loanSchema.index({ status: 1 });
loanSchema.index({ dueDate: 1 });

const LoanModel = model<LoanDocument, LoanModelInterface>('Loan', loanSchema);

export default LoanModel;