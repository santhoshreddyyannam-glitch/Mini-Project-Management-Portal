const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');

const AuthController = {
  async register(req, res) {
    try {
      const { username, email, password } = req.body;

      // Validation
      if (!username || username.trim().length < 3) {
        return res.status(400).json({ error: 'Username must be at least 3 characters long.' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (!password || password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      }

      // Check if username already exists
      const existingUser = await UserModel.findByUsername(username.trim());
      if (existingUser) {
        return res.status(400).json({ error: 'Username is already taken.' });
      }

      // Check if email already exists
      const existingEmail = await UserModel.findByEmail(email.trim().toLowerCase());
      if (existingEmail) {
        return res.status(400).json({ error: 'Email is already registered.' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Save user
      const user = await UserModel.createUser(
        username.trim(),
        email.trim().toLowerCase(),
        passwordHash
      );

      res.status(201).json({
        message: 'Registration successful! You can now log in.',
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal Server Error during registration.' });
    }
  },

  async login(req, res) {
    try {
      const { identifier, password } = req.body; // Can login with email or username

      if (!identifier || !password) {
        return res.status(400).json({ error: 'Please enter username/email and password.' });
      }

      const cleanIdentifier = identifier.trim();
      let user;

      // Search by email or username
      if (cleanIdentifier.includes('@')) {
        user = await UserModel.findByEmail(cleanIdentifier.toLowerCase());
      } else {
        user = await UserModel.findByUsername(cleanIdentifier);
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials. User not found.' });
      }

      // Match password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials. Incorrect password.' });
      }

      // Sign JWT
      const token = jwt.sign(
        { id: user.id, username: user.username, email: user.email },
        process.env.JWT_SECRET || 'super_secret_key',
        { expiresIn: '24h' }
      );

      res.status(200).json({
        message: 'Login successful!',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal Server Error during login.' });
    }
  }
};

module.exports = AuthController;
