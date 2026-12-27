const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// Sentinelle : laisse passer seulement les requêtes avec un jeton valide
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Non autorisé, aucun jeton fourni' });
  }

  try {
    // "Bearer eyJ..." -> on garde la deuxième partie
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // On relit l'utilisateur en base : son rôle est donc toujours à jour
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'Non autorisé, utilisateur introuvable' });
    }
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Votre session a expiré, veuillez vous reconnecter' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Non autorisé, jeton invalide' });
    }
    return res.status(500).json({ message: 'Erreur interne du serveur' });
  }
};

// À placer après protect : réserve la route aux administrateurs
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Accès refusé : droits administrateur requis' });
};

module.exports = { protect, adminOnly };
