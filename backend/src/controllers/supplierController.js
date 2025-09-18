const prisma = require('../utils/prisma');

const MOROCCO = 'Morocco';

exports.list = async (req, res, next) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: {
        country: { equals: MOROCCO, mode: 'insensitive' },
      },
      include: { products: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ suppliers });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const supplier = await prisma.supplier.findFirst({
      where: {
        id,
        country: { equals: MOROCCO, mode: 'insensitive' },
      },
      include: { products: true },
    });
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    res.json({ supplier });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, phone, city, verified } = req.body;
    if (!name || !phone || !city) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const supplier = await prisma.supplier.create({
      data: {
        name,
        phone,
        country: MOROCCO,
        city,
        verified: Boolean(verified),
      },
      include: { products: true },
    });
    res.status(201).json({ supplier });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = { ...req.body, country: MOROCCO };
    if (data.verified !== undefined) {
      data.verified = Boolean(data.verified);
    }
    if (data.city === undefined || data.city === null || data.city === '') {
      delete data.city;
    }
    const supplier = await prisma.supplier.update({
      where: { id },
      data,
      include: { products: true },
    });
    res.json({ supplier });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.supplier.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    next(error);
  }
};
