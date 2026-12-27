const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    // Relation 1:1 : unique empêche un deuxième profil pour le même utilisateur
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    // ^$ accepte un champ vide, \d{8} accepte 8 chiffres
    phone: {
      type: String,
      trim: true,
      match: [/^$|^\d{8}$/, 'Le téléphone doit contenir 8 chiffres']
    },
    bio: {
      type: String,
      maxlength: [200, 'La bio ne peut pas dépasser 200 caractères']
    },
    country: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
