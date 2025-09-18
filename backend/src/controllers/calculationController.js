const prisma = require('../utils/prisma');

exports.list = async (req, res, next) => {
  try {
    const calculations = await prisma.calculation.findMany({
      where: { userId: req.user.id },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ calculations });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { productId, productCost, shipping, insurancePercent, dutyPercent, vatPercent } = req.body;

    const productCostNum = Number(productCost) || 0;
    const shippingNum = Number(shipping) || 0;
    const insuranceRate = Number(insurancePercent) || 0;
    const dutyRate = Number(dutyPercent) || 0;
    const vatRate = Number(vatPercent) || 0;

    const insuranceAmount = productCostNum * (insuranceRate / 100);
    const cif = productCostNum + shippingNum + insuranceAmount;
    const duty = cif * (dutyRate / 100);
    const vat = (cif + duty) * (vatRate / 100);
    const total = cif + duty + vat;

    const calculation = await prisma.calculation.create({
      data: {
        userId: req.user.id,
        productId: productId ? Number(productId) : undefined,
        cif,
        duty,
        vat,
        total,
      },
      include: { product: true },
    });

    res.status(201).json({ calculation });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.calculation.delete({
      where: {
        id,
      },
    });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Calculation not found' });
    }
    next(error);
  }
};
