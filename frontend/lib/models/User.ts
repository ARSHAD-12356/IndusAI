import mongoose from 'mongoose';
import { PROFESSION_VALUES } from '@/lib/professions';

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        maxlength: [60, 'Name cannot be more than 60 characters'],
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please fill a valid email address',
        ],
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
    },
    profession: {
        type: String,
        enum: [...PROFESSION_VALUES, ''],
        default: '', // empty for accounts created before professions existed
    },
    specialization: {
        type: String, // e.g. "software" for engineers; see SPECIALIZATIONS
        default: '',
    },
    phone: {
        type: String,
        default: '',
    },
    country: {
        type: String,
        default: '',
    },
    profilePic: {
        type: String,
        default: '',
    },
    themeColor: {
        type: String,
        default: '#4f46e5', // Default Indigo
    }
}, { timestamps: true });

// In dev, hot reload can keep an older cached model that lacks new fields; rebuild it if so.
if (mongoose.models.User && (!mongoose.models.User.schema.path('profession') || !mongoose.models.User.schema.path('specialization'))) {
    mongoose.deleteModel('User');
}

export default mongoose.models.User || mongoose.model('User', UserSchema);
