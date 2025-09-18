const prisma = require('../utils/prisma');

const MOROCCO = 'Morocco';

const buildFilters = (query) => {
  const { category, moq, leadTime, city } = query;

  const supplierFilters = {
    country: { equals: MOROCCO, mode: 'insensitive' },
  };

  if (city) {
    supplierFilters.city = { equals: city, mode: 'insensitive' };
  }

  const filters = {
    supplier: supplierFilters,
  };

  if (category) {
    filters.category = { equals: category, mode: 'insensitive' };
  }
  if (moq) {
    const moqNumber = parseInt(moq, 10);
    if (!Number.isNaN(moqNumber)) {
      filters.moq = { lte: moqNumber };
    }
  }
  if (leadTime) {
    const leadNumber = parseInt(leadTime, 10);
    if (!Number.isNaN(leadNumber)) {
      filters.leadTime = { lte: leadNumber };
    }
  }

  return filters;
};

const buildOrderBy = (sort) => {
  switch (sort) {
    case 'moq_asc':
      return { moq: 'asc' };
    case 'moq_desc':
      return { moq: 'desc' };
    case 'leadtime_asc':
      return { leadTime: 'asc' };
    case 'leadtime_desc':
      return { leadTime: 'desc' };
    case 'newest':
    default:
      return { createdAt: 'desc' };
  }
};

exports.list = async (req, res, next) => {
  try {
    const filters = buildFilters(req.query);
    const orderBy = buildOrderBy(req.query.sort);

    const products = await prisma.product.findMany({
      where: filters,
      include: {
        supplier: true,
      },
      orderBy,
    });

    const categories = await prisma.product.findMany({
      select: { category: true },
      distinct: ['category'],
      where: {
        supplier: {
          country: { equals: MOROCCO, mode: 'insensitive' },
        },
      },
      orderBy: {
        category: 'asc',
      },
    });

    res.json({
      products,
      categories: categories.map((item) => item.category),
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findFirst({
      where: {
        id,
        supplier: {
          country: { equals: MOROCCO, mode: 'insensitive' },
        },
      },
      include: { supplier: true },
    });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, category, priceRange, moq, leadTime, supplierId } = req.body;
    if (!name || !category || !priceRange || !supplierId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const supplier = await prisma.supplier.findFirst({
      where: { id: Number(supplierId), country: { equals: MOROCCO, mode: 'insensitive' } },
    });
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        category,
        priceRange,
        moq: Number(moq) || 0,
        leadTime: Number(leadTime) || 0,
        supplierId: Number(supplierId),
      },
      include: { supplier: true },
    });

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.product.findFirst({
      where: {
        id,
        supplier: {
          country: { equals: MOROCCO, mode: 'insensitive' },
        },
      },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const data = { ...req.body };

    if (data.supplierId !== undefined) {
      const supplier = await prisma.supplier.findFirst({
        where: {
          id: Number(data.supplierId),
          country: { equals: MOROCCO, mode: 'insensitive' },
        },
      });
      if (!supplier) {
        return res.status(400).json({ message: 'Suppliers must be based in Morocco' });
      }
      data.supplierId = supplier.id;
    }

    if (data.moq !== undefined) data.moq = Number(data.moq);
    if (data.leadTime !== undefined) data.leadTime = Number(data.leadTime);

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { supplier: true },
    });

    res.json({ product });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Product not found' });
    }
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Product not found' });
    }
    next(error);
  }
};
