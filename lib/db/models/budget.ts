import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IBudgetEnvelope {
  categoryId: Types.ObjectId;
  plannedAmount: Types.Decimal128;
}

export interface IBudget extends Document {
  userId: string;
  periodYear: number;
  periodMonth: number;
  totalAllocated: Types.Decimal128;
  envelopes: Types.DocumentArray<IBudgetEnvelope & Document> | IBudgetEnvelope[];
  createdAt: Date;
  updatedAt: Date;
}

export const BudgetEnvelopeSchema = new Schema<IBudgetEnvelope>(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'categoryId is required for envelope allocation.'],
    },
    plannedAmount: {
      type: Schema.Types.Decimal128,
      required: [true, 'plannedAmount is required for envelope allocation.'],
    },
  },
  { _id: false }
);

export const BudgetSchema = new Schema<IBudget>(
  {
    userId: {
      type: String,
      required: [true, 'userId is required.'],
      index: true,
    },
    periodYear: {
      type: Number,
      required: [true, 'periodYear is required.'],
      min: 1900,
      max: 2100,
    },
    periodMonth: {
      type: Number,
      required: [true, 'periodMonth is required.'],
      min: 1,
      max: 12,
    },
    totalAllocated: {
      type: Schema.Types.Decimal128,
      required: true,
      default: () => Types.Decimal128.fromString('0.00'),
    },
    envelopes: {
      type: [BudgetEnvelopeSchema],
      default: [],
      validate: {
        validator: function (envelopes: IBudgetEnvelope[]) {
          if (!envelopes || envelopes.length === 0) return true;
          const ids = envelopes.map((e) => e.categoryId.toString());
          return new Set(ids).size === ids.length;
        },
        message: 'Duplicate category allocations within one budget are not permitted.',
      },
    },
  },
  {
    timestamps: true,
    collection: 'budgets',
    toJSON: { virtuals: true, getters: true },
    toObject: { virtuals: true, getters: true },
  }
);

// Exactly ONE budget document per user per Financial Period (calendar month)
BudgetSchema.index({ userId: 1, periodYear: 1, periodMonth: 1 }, { unique: true });

export const BudgetModel: Model<IBudget> =
  mongoose.models.Budget || mongoose.model<IBudget>('Budget', BudgetSchema);

export default BudgetModel;

