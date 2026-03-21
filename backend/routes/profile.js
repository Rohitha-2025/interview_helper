import express from 'express';
import Profile from '../models/Profile.js';

const router = express.Router();

// GET /api/profile/:user_id
router.get('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const profile = await Profile.findById(user_id);

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({
      id: profile._id,
      username: profile.username,
      full_name: profile.full_name,
      email: profile.email,
      dream_company: profile.dream_company,
      photo: profile.photo,
      dreamCompany: profile.dream_company,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/profile/:user_id
router.put('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { username, full_name, email, dream_company, dreamCompany, photo } = req.body;

    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (full_name !== undefined) updateData.full_name = full_name;
    if (email !== undefined) updateData.email = email;
    if (photo !== undefined) updateData.photo = photo;
    // Accept both camelCase and snake_case for dream company
    if (dreamCompany !== undefined) updateData.dream_company = dreamCompany;
    if (dream_company !== undefined) updateData.dream_company = dream_company;

    const updated = await Profile.findByIdAndUpdate(
      user_id,
      { $set: updateData },
      { new: true, upsert: true }
    );

    res.json({ message: 'Profile updated', data: updated });
  } catch (error) {
    console.error('Profile update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/profile/:user_id/setup
router.post('/:user_id/setup', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { dreamCompany, skills, experience, degree, domain } = req.body;

    await Profile.findByIdAndUpdate(
      user_id,
      { $set: { dream_company: dreamCompany } },
      { new: true, upsert: true }
    );

    res.json({ message: 'Setup data saved', setup: { dreamCompany, skills, experience, degree, domain } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
