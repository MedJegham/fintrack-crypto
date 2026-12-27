// Traduit une erreur attrapée par un catch en réponse HTTP.
// Évite de répéter les mêmes if dans tous les contrôleurs.
const handleError = (res, err) => {
  // Une règle du schéma Mongoose n'est pas respectée
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  // L'identifiant reçu n'est pas un ObjectId valide
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide' });
  }
  // Code MongoDB : une valeur "unique" existe déjà
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Cette valeur existe déjà' });
  }
  console.error(err);
  return res.status(500).json({ message: 'Erreur interne du serveur' });
};

module.exports = handleError;
