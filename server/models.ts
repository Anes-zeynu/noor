import mongoose, { Schema } from 'mongoose';

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  avatarUrl?: string;
  preferences: {
    language: 'en' | 'ar' | 'am' | 'om';
    theme: 'light' | 'dark';
    city: string;
    country: string;
    lat: number;
    lng: number;
    method: number;
    school: number;
    quranFontSize: number;
    reciter: string;
  };
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatarUrl: { type: String, default: '' },
    preferences: {
      language: { type: String, enum: ['en', 'ar', 'am', 'om'], default: 'en' },
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      city: { type: String, default: 'Addis Ababa' },
      country: { type: String, default: 'Ethiopia' },
      lat: { type: Number, default: 9.03 },
      lng: { type: Number, default: 38.74 },
      method: { type: Number, default: 3 },
      school: { type: Number, default: 0 },
      quranFontSize: { type: Number, default: 28 },
      reciter: { type: String, default: 'ar.alafasy' },
    },
  },
  { timestamps: true }
);

const bookmarkSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, enum: ['quran', 'dua'], required: true },
    refId: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    arabic: { type: String, default: '' },
    translation: { type: String, default: '' },
  },
  { timestamps: true }
);

const worshipSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    date: { type: String, required: true },
    prayers: {
      fajr: { type: Boolean, default: false },
      dhuhr: { type: Boolean, default: false },
      asr: { type: Boolean, default: false },
      maghrib: { type: Boolean, default: false },
      isha: { type: Boolean, default: false },
    },
    quranPages: { type: Number, default: 0 },
    dhikrCount: { type: Number, default: 0 },
    adhkarMorning: { type: Boolean, default: false },
    adhkarEvening: { type: Boolean, default: false },
    goalQuranPages: { type: Number, default: 4 },
    goalDhikr: { type: Number, default: 100 },
  },
  { timestamps: true }
);
worshipSchema.index({ userId: 1, date: 1 }, { unique: true });

const learningProgressSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true },
    completedLessons: { type: [String], default: [] },
    quizScores: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const articleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    summary: { type: String, required: true },
    body: { type: String, required: true },
    reference: { type: String, required: true },
    readMinutes: { type: Number, default: 4 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const announcementSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    category: { type: String, enum: ['community', 'reminder', 'update'], default: 'reminder' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const duaSchema = new Schema(
  {
    category: { type: String, required: true },
    title: { type: String, required: true },
    arabic: { type: String, required: true },
    transliteration: { type: String, default: '' },
    english: { type: String, required: true },
    amharic: { type: String, default: '' },
    afaanOromo: { type: String, default: '' },
    reference: { type: String, required: true },
    repeat: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const BookmarkModel = mongoose.models.Bookmark || mongoose.model('Bookmark', bookmarkSchema);
export const WorshipModel = mongoose.models.WorshipRecord || mongoose.model('WorshipRecord', worshipSchema);
export const LearningProgressModel =
  mongoose.models.LearningProgress || mongoose.model('LearningProgress', learningProgressSchema);
export const ArticleModel = mongoose.models.Article || mongoose.model('Article', articleSchema);
export const AnnouncementModel =
  mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);
export const DuaModel = mongoose.models.DuaItem || mongoose.model('DuaItem', duaSchema);
