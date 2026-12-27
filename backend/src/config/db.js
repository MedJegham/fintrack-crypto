const mongoose = require('mongoose');

// Ouvre la connexion à MongoDB Atlas (opération réseau, donc asynchrone)
async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI est absent du fichier .env');
  }
  await mongoose.connect(uri);
  console.log('Connexion à MongoDB réussie');
}

module.exports = connectDB;
