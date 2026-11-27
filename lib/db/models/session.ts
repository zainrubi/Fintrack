import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ISession extends Document {
  userId: string;
  refreshTokenHash: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  lastActiveAt: Date;
  expiresAt: Date;
  isRevoked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const SessionSchema = new Schema<ISession>(
  {
    userId: {
      type: String,
      required: [true, 'userId is required.'],
      index: true,
    },
    refreshTokenHash: {
      type: String,
      required: [true, 'refreshTokenHash is required.'],
      unique: true,
      index: true,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: [true, 'expiresAt is required.'],
    },
    isRevoked: {
      type: Boolean,
      default: false,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'sessions',
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Multi-tenant active session lookup and bulk revocation index
SessionSchema.index({ userId: 1, isRevoked: 1 });

// TTL index for automatic cleanup of expired sessions
// Note: TTL deletion is asynchronous; application-level expiration checks remain mandatory
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SessionModel: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);

export default SessionModel;

