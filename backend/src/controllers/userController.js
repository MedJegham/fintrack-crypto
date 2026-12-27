const User = require('../models/userModel');
const handleError = require('../utils/errorHandler');

// GET /api/users (admin)
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { getUsers };
