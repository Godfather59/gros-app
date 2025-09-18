const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const supplierData = [
  { name: 'Atlas Sourcing Group', phone: '+212600111111', country: 'Morocco', city: 'Casablanca', verified: true },
  { name: 'Marrakech Markets Co', phone: '+212620222222', country: 'Morocco', city: 'Marrakech', verified: true },
  { name: 'Tangier Trade Hub', phone: '+212630333333', country: 'Morocco', city: 'Tangier', verified: false },
  { name: 'Rabat Wholesale Collective', phone: '+212640444444', country: 'Morocco', city: 'Rabat', verified: true },
  { name: 'Agadir Supply Chain', phone: '+212650555555', country: 'Morocco', city: 'Agadir', verified: false },
];

const productData = [
  { name: 'Handcrafted Argan Oil', category: 'Beauty & Personal Care', priceRange: '90 MAD - 130 MAD', moq: 200, leadTime: 12, supplier: 'Atlas Sourcing Group' },
  { name: 'Traditional Moroccan Rugs', category: 'Home & Living', priceRange: '650 MAD - 780 MAD', moq: 20, leadTime: 25, supplier: 'Marrakech Markets Co' },
  { name: 'Chefchaouen Blue Ceramics', category: 'Kitchen & Dining', priceRange: '75 MAD - 110 MAD', moq: 150, leadTime: 18, supplier: 'Tangier Trade Hub' },
  { name: 'Leather Poufs', category: 'Furniture & Decor', priceRange: '240 MAD - 320 MAD', moq: 60, leadTime: 21, supplier: 'Rabat Wholesale Collective' },
  { name: 'Organic Saffron Threads', category: 'Food & Beverage', priceRange: '35 MAD - 55 MAD', moq: 500, leadTime: 15, supplier: 'Atlas Sourcing Group' },
  { name: 'Tadelakt Soap Sets', category: 'Beauty & Personal Care', priceRange: '28 MAD - 42 MAD', moq: 300, leadTime: 16, supplier: 'Agadir Supply Chain' },
  { name: 'Berber Silver Jewelry', category: 'Accessories', priceRange: '120 MAD - 180 MAD', moq: 80, leadTime: 22, supplier: 'Marrakech Markets Co' },
  { name: 'Moroccan Mint Tea Gift Box', category: 'Food & Beverage', priceRange: '45 MAD - 60 MAD', moq: 250, leadTime: 14, supplier: 'Tangier Trade Hub' },
  { name: 'Hand-painted Tagine Pots', category: 'Kitchen & Dining', priceRange: '90 MAD - 140 MAD', moq: 100, leadTime: 20, supplier: 'Rabat Wholesale Collective' },
  { name: 'Argan-infused Hair Serum', category: 'Beauty & Personal Care', priceRange: '65 MAD - 95 MAD', moq: 220, leadTime: 13, supplier: 'Agadir Supply Chain' },
];

async function main() {
  console.log('Starting seed...');

  await prisma.savedItem.deleteMany();
  await prisma.calculation.deleteMany();
  await prisma.product.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      name: 'Demo User',
      email: 'demo@example.com',
      passwordHash,
    },
  });

  console.log(`Created demo user: ${user.email}`);

  const suppliers = {};
  for (const supplier of supplierData) {
    const created = await prisma.supplier.create({ data: supplier });
    suppliers[created.name] = created;
    console.log(`Created supplier: ${created.name}`);
  }

  for (const product of productData) {
    const supplier = suppliers[product.supplier];
    if (!supplier) {
      continue;
    }
    await prisma.product.create({
      data: {
        name: product.name,
        category: product.category,
        priceRange: product.priceRange,
        moq: product.moq,
        leadTime: product.leadTime,
        supplierId: supplier.id,
      },
    });
    console.log(`Created product: ${product.name}`);
  }

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
