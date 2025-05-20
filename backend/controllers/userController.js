const User = require('../models/User');

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  const { nama, ttl, nip } = req.body;
  const updated = await User.findByIdAndUpdate(req.user.id, { nama, ttl, nip }, { new: true });
  res.json(updated);
};
