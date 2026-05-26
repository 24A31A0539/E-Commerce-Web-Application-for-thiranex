import Product from '../models/productModel.js';

// @desc    Fetch all products with filtering, search, sorting, and pagination
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.limit) || 8;
    const page = Number(req.query.page) || 1;

    // Build query filter
    const queryFilter = {};

    // 1. Search Query (Title or Description keyword)
    if (req.query.search) {
      queryFilter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // 2. Category Filter
    if (req.query.category && req.query.category !== 'All') {
      queryFilter.category = req.query.category;
    }

    // 3. Price Filter
    if (req.query.minPrice || req.query.maxPrice) {
      queryFilter.price = {};
      if (req.query.minPrice) {
        queryFilter.price.$gte = Number(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        queryFilter.price.$lte = Number(req.query.maxPrice);
      }
    }

    // 4. Ratings Filter
    if (req.query.rating) {
      queryFilter.ratings = { $gte: Number(req.query.rating) };
    }

    // Determine Sorting Option
    let sortOption = { createdAt: -1 }; // Default: newest
    if (req.query.sort) {
      if (req.query.sort === 'priceAsc') {
        sortOption = { price: 1 };
      } else if (req.query.sort === 'priceDesc') {
        sortOption = { price: -1 };
      } else if (req.query.sort === 'topRated') {
        sortOption = { ratings: -1 };
      } else if (req.query.sort === 'newest') {
        sortOption = { createdAt: -1 };
      }
    }

    const count = await Product.countDocuments(queryFilter);
    const products = await Product.find(queryFilter)
      .sort(sortOption)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    // Get unique categories for side filter
    const categories = await Product.distinct('category');

    res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      totalProducts: count,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      // Find related products (same category, excluding current product)
      const relatedProducts = await Product.find({
        category: product.category,
        _id: { $ne: product._id },
      }).limit(4);

      res.json({ product, relatedProducts });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const { title, price, description, images, category, stock } = req.body;

    if (!title || !price || !description || !images || !category || stock === undefined) {
      res.status(400);
      return next(new Error('Please fill in all product fields'));
    }

    const product = new Product({
      title,
      price,
      user: req.user._id,
      images: Array.isArray(images) ? images : [images],
      category,
      stock,
      description,
      ratings: 0,
      numReviews: 0,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  const { title, price, description, images, category, stock } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.title = title || product.title;
      product.price = price !== undefined ? price : product.price;
      product.description = description || product.description;
      product.images = images ? (Array.isArray(images) ? images : [images]) : product.images;
      product.category = category || product.category;
      product.stock = stock !== undefined ? stock : product.stock;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.deleteOne({ _id: product._id });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
export const createProductReview = async (req, res, next) => {
  const { rating, comment } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        res.status(400);
        return next(new Error('Product already reviewed'));
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.ratings =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};
