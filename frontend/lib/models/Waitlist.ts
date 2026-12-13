import mongoose from 'mongoose';
import { PROFESSION_VALUES } from '@/lib/professions';

/** People waiting for a profession agent that is not live yet. One entry per email + profession. */
const WaitlistSchema = new mongoose.Schema({
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    profession: { type: String, required: true, enum: PROFESSION_VALUES },
}, { timestamps: true });

WaitlistSchema.index({ email: 1, profession: 1 }, { unique: true });

export default mongoose.models.Waitlist || mongoose.model('Waitlist', WaitlistSchema);
