import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';

// @desc    Create new order & decrement product stocks
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res, next) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    totalPrice,
  } = req.body;

  try {
    if (!orderItems || orderItems.length === 0) {
      res.status(400);
      return next(new Error('No order items found'));
    }

    if (!shippingAddress || !shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.country) {
      res.status(400);
      return next(new Error('Complete shipping address is required'));
    }

    // Verify stock and map items
    const productsToUpdate = [];
    for (const item of orderItems) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        res.status(404);
        return next(new Error(`Product not found: ${item.title}`));
      }
      if (dbProduct.stock < item.quantity) {
        res.status(400);
        return next(new Error(`Insufficient stock for product: ${item.title}`));
      }
      productsToUpdate.push({ product: dbProduct, qty: item.quantity });
    }

    // Create Order
    const order = new Order({
      user: req.user._id,
      products: orderItems.map((item) => ({
        product: item.product,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        image: item.image || (item.images && item.images[0]) || '',
      })),
      shippingAddress,
      paymentMethod,
      totalAmount: totalPrice,
      paymentResult: {
        id: 'mock_tx_' + Math.random().toString(36).substring(2, 11).toUpperCase(),
        status: 'COMPLETED',
        update_time: new Date().toISOString(),
        email_address: req.user.email,
      },
      orderStatus: 'Pending',
    });

    const createdOrder = await order.save();

    // Decrement stocks
    for (const entry of productsToUpdate) {
      entry.product.stock -= entry.qty;
      await entry.product.save();
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      'user',
      'name email'
    );

    if (order) {
      // Allow access if admin, or if the order belongs to the user
      if (
        req.user.role === 'admin' ||
        order.user._id.toString() === req.user._id.toString()
      ) {
        res.json(order);
      } else {
        res.status(403);
        return next(new Error('Not authorized to view this order'));
      }
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'id name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  const { status, note } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      if (!['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
        res.status(400);
        return next(new Error('Invalid order status'));
      }

      order.orderStatus = status;
      
      // If updating status, add custom comments/notes to status history
      const lastHistoryIndex = order.statusHistory.length - 1;
      if (lastHistoryIndex >= 0 && note) {
        order.statusHistory[lastHistoryIndex].note = note;
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete order (Admin)
// @route   DELETE /api/orders/:id
// @access  Private/Admin
export const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      await Order.deleteOne({ _id: order._id });
      res.json({ message: 'Order deleted successfully' });
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics & statistical graphs data (Admin)
// @route   GET /api/orders/stats/dashboard
// @access  Private/Admin
export const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments({});
    const totalOrders = await Order.countDocuments({});

    // Revenue calculation (aggregate total of non-cancelled orders)
    const revenueStats = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // Recent orders (last 5)
    const recentOrders = await Order.find({})
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Sales by Category
    const salesByCategory = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$products' },
      {
        $lookup: {
          from: 'products',
          localField: 'products.product',
          foreignField: '_id',
          as: 'productDetails',
        },
      },
      { $unwind: '$productDetails' },
      {
        $group: {
          _id: '$productDetails.category',
          revenue: { $sum: { $multiply: ['$products.quantity', '$products.price'] } },
          itemsSold: { $sum: '$products.quantity' },
        },
      },
    ]);

    res.json({
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
      },
      recentOrders,
      salesByCategory,
    });
  } catch (error) {
    next(error);
  }
};
