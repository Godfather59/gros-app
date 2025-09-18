const prisma = require('../utils/prisma');

const formatSavedItem = (item) => ({
  id: item.id,
  createdAt: item.createdAt,
  type: item.product ? 'product' : 'supplier',
  product: item.product
    ? {
        id: item.product.id,
        name: item.product.name,
        category: item.product.category,
        moq: item.product.moq,
        leadTime: item.product.leadTime,
        priceRange: item.product.priceRange,
        supplier: item.product.supplier
          ? {
              id: item.product.supplier.id,
              name: item.product.supplier.name,
              city: item.product.supplier.city,
              country: item.product.supplier.country,
            }
          : null,
      }
    : null,
  supplier: item.supplier
    ? {
        id: item.supplier.id,
        name: item.supplier.name,
        phone: item.supplier.phone,
        city: item.supplier.city,
        country: item.supplier.country,
        verified: item.supplier.verified,
      }
    : null,
});

exports.list = async (req, res, next) => {
  try {
    const items = await prisma.savedItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: { supplier: true },
        },
        supplier: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ items: items.map(formatSavedItem) });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { productId, supplierId } = req.body;
    if (!productId && !supplierId) {
      return res.status(400).json({ message: 'Specify productId or supplierId' });
    }

    const data = {
      userId: req.user.id,
      productId: productId ? Number(productId) : undefined,
      supplierId: supplierId ? Number(supplierId) : undefined,
    };

    const saved = await prisma.savedItem.create({
      data,
      include: {
        product: { include: { supplier: true } },
        supplier: true,
      },
    });

    res.status(201).json({ item: formatSavedItem(saved) });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.savedItem.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Saved item not found' });
    }
    next(error);
  }
};

exports.exportCsv = async (req, res, next) => {
  try {
    const items = await prisma.savedItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: { include: { supplier: true } },
        supplier: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const header = ['Type', 'Name', 'Category', 'MOQ', 'Lead Time', 'City', 'Phone', 'Supplier'];
    const rows = items.map((item) => {
      if (item.product) {
        return [
          'Product',
          item.product.name,
          item.product.category,
          item.product.moq,
          item.product.leadTime,
          item.product.supplier?.city || '',
          '',
          item.product.supplier?.name || '',
        ];
      }
      return [
        'Supplier',
        item.supplier?.name || '',
        '',
        '',
        '',
        item.supplier?.city || '',
        item.supplier?.phone || '',
        '',
      ];
    });

    const csv = [header, ...rows]
      .map((line) => line.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename="saved-items.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};
