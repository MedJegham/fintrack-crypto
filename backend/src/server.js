const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');
const assetRoutes = require('./routes/assetRoutes');
const portfolioRoutes = require('./routes/portfolioRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Charge les variables du fichier .env dans process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Adresses du front-end autorisées, séparées par des virgules dans .env
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

// Middlewares globaux (avant les routes)
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Montage des routeurs
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/portfolios', portfolioRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Sonde utilisée par Render pour vérifier que l'API fonctionne
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// On se connecte à la base, puis on démarre l'écoute
(async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET est absent du fichier .env');
    }
    await connectDB(process.env.MONGO_URI);
    app.listen(PORT, () => {
      console.log(`Serveur en écoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erreur de démarrage du serveur :', err.message);
    process.exit(1);
  }
})();
