
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' });

exports.getMe = async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        role: req.user.role
      }
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

exports.register = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = new User({ email, password, role });
    await user.save();

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        email,
        role
      }
    });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    console.log('[AUTH] login attempt:', { email, role });

    const user = await User.findOne({ email });

    if (!user) {
      console.log('[AUTH] user not found:', email);
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      console.log('[AUTH] wrong password for:', email);
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    if (role && user.role !== role) {
      console.log('[AUTH] role mismatch:', {
        expected: role,
        actual: user.role
      });

      return res.status(400).json({
        msg: 'Invalid role for this account'
      });
    }

    const token = generateToken(user._id);

    console.log('[AUTH] login success:', {
      email,
      role: user.role
    });

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error('[AUTH] login error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
};