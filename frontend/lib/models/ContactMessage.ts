import mongoose from 'mongoose';

export const CONTACT_TOPICS = ['general', 'support', 'billing', 'partnership', 'press'] as const;

/** Messages sent from the /contact page. */
const ContactMessageSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    topic: { type: String, required: true, enum: CONTACT_TOPICS },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
}, { timestamps: true });

export default mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
