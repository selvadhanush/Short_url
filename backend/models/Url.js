import mongoose from 'mongoose';

const urlSchema = new mongoose.Schema(
    {
        originalUrl: {
            type: String,
            required: true,
            trim: true,
        },
        shortId: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
        },
        customUrl: {
            type: String,
            default: null,
            sparse: true,
            trim: true,
        },
        clicks: {
            type: Number,
            default: 0,
        },
        expireAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true, // adds createdAt + updatedAt
    }
);

// Auto-delete expired docs via MongoDB TTL index (only when expireAt is set)
urlSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0, sparse: true });

const Url = mongoose.model('Url', urlSchema);

export default Url;
