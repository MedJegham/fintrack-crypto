const Profile = require('../models/profileModel');
const handleError = require('../utils/errorHandler');

// GET /api/profile : le profil de l'utilisateur connecté
const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate('user', 'name email role');
    if (!profile) {
      return res.status(404).json({ message: 'Profil introuvable' });
    }
    res.status(200).json(profile);
  } catch (err) {
    handleError(res, err);
  }
};

// PUT /api/profile
const updateProfile = async (req, res) => {
  try {
    const { phone, bio, country } = req.body || {};
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profil introuvable' });
    }

    // On modifie seulement les champs envoyés (un texte vide efface la valeur)
    if (phone !== undefined) profile.phone = phone;
    if (bio !== undefined) profile.bio = bio;
    if (country !== undefined) profile.country = country;
    await profile.save();

    const populated = await profile.populate('user', 'name email role');
    res.status(200).json(populated);
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { getProfile, updateProfile };
