import Cart from '../models/cartModel.js';
import Product from '../models/productModel.js';

// @desc    Get logged in user cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'title price stock images category',
    });

    // If no cart, create one
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res, next) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity) || 1;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex >= 0) {
      // Item already in cart, increment quantity
      cart.items[itemIndex].quantity += qty;
    } else {
      // New item
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    
    // Return populated cart
    const populatedCart = await cart.populate({
      path: 'items.product',
      select: 'title price stock images category',
    });
    
    res.json(populatedCart);
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart
// @access  Private
export const updateCartItem = async (req, res, next) => {
  const { productId, quantity } = req.body;

  try {
    if (quantity === undefined || quantity <= 0) {
      res.status(400);
      return next(new Error('Invalid quantity'));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart not found'));
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex >= 0) {
      cart.items[itemIndex].quantity = Number(quantity);
      await cart.save();

      const populatedCart = await cart.populate({
        path: 'items.product',
        select: 'title price stock images category',
      });
      res.json(populatedCart);
    } else {
      res.status(404);
      return next(new Error('Product not found in cart'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
export const removeFromCart = async (req, res, next) => {
  const { productId } = req.params;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart not found'));
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();

    const populatedCart = await cart.populate({
      path: 'items.product',
      select: 'title price stock images category',
    });
    res.json(populatedCart);
  } catch (error) {
    next(error);
  }
};

// @desc    Clear user cart
// @route   POST /api/cart/clear
// @access  Private
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: 'Cart cleared successfully', items: [] });
  } catch (error) {
    next(error);
  }
};
