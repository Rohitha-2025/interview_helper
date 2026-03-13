import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  _id: String,
  email: String,
  username: String,
  full_name: String,
  dream_company: String,
  photo: String,
}, { timestamps: true });

export default mongoose.model('Profile', profileSchema);
