const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Profile = require('../models/profileModel');
const { isNotEmpty } = require('../utils/validators');
const handleError = require('../utils/errorHandler');

// Fabrique un jeton signé, valable 1 jour
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Réponse commune à l'inscription et à la connexion (sans mot de passe)
const buildSession = (user) => ({
  token: generateToken(user._id),
  user: { id: user._id, name: user.name, email: user.email, role: user.role }
});

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!isNotEmpty(name) || !isNotEmpty(email) || !isNotEmpty(password)) {
      return res.status(400).json({ message: 'Nom, email et mot de passe requis' });
    }
    // Vérifié ici, car le schéma ne voit que le hash (toujours 60 caractères)
    if (password.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // role est forcé : personne ne peut s'inscrire comme admin
    const user = await User.create({ name, email, password: hashedPassword, role: 'user' });
    // Relation 1:1 : chaque utilisateur reçoit un profil vide
    await Profile.create({ user: user._id });

    res.status(201).json(buildSession(user));
  } catch (err) {
    handleError(res, err);
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!isNotEmpty(email) || !isNotEmpty(password)) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    // Même message dans les deux cas : on ne révèle pas si l'email existe
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    res.status(200).json(buildSession(user));
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { register, login };
