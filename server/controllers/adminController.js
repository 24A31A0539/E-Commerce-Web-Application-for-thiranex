import User from '../models/userModel.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
export const updateUserRole = async (req, res, next) => {
  const { role } = req.body;

  try {
    if (!['user', 'admin'].includes(role)) {
      res.status(400);
      return next(new Error('Invalid role specified'));
    }

    const user = await User.findById(req.params.id);

    if (user) {
      // Prevent admins from de-escalating themselves
      if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
        res.status(400);
        return next(new Error('You cannot remove the admin role from yourself'));
      }

      user.role = role;
      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // Prevent self-deletion
      if (user._id.toString() === req.user._id.toString()) {
        res.status(400);
        return next(new Error('You cannot delete your own admin account'));
      }

      await User.deleteOne({ _id: user._id });
      res.json({ message: 'User deleted successfully' });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  } catch (error) {
    next(error);
  }
};
