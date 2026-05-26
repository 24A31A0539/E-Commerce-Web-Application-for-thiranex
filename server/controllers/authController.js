import User from '../models/userModel.js';
import Cart from '../models/cartModel.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Please fill in all fields'));
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      return next(new Error('User already exists'));
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'user', // Default role
    });

    if (user) {
      // Initialize an empty cart for the user
      await Cart.create({ user: user._id, items: [] });

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        wishlist: user.wishlist,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      return next(new Error('Invalid user data'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      return next(new Error('Please provide email and password'));
    }

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        wishlist: user.wishlist || [],
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        wishlist: user.wishlist,
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Mock Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPasswordSimulation = async (req, res, next) => {
  const { email } = req.body;

  try {
    if (!email) {
      res.status(400);
      return next(new Error('Email is required'));
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      return next(new Error('User with this email does not exist'));
    }

    // Since it's a simulated flow, we just return success
    res.json({
      success: true,
      message: 'Password reset link sent to registered email. (Simulated flow)',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle item in user wishlist
// @route   POST /api/auth/wishlist
// @access  Private
export const toggleWishlist = async (req, res, next) => {
  const { productId } = req.body;

  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    const index = user.wishlist.indexOf(productId);
    if (index >= 0) {
      // Remove product from wishlist
      user.wishlist.splice(index, 1);
      await user.save();
      res.json({ message: 'Product removed from wishlist', wishlist: user.wishlist });
    } else {
      // Add product to wishlist
      user.wishlist.push(productId);
      await user.save();
      res.json({ message: 'Product added to wishlist', wishlist: user.wishlist });
    }
  } catch (error) {
    next(error);
  }
};
