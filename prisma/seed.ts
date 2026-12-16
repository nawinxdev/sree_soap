import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Sree Soap Shop database...');

  // 1. Seed Admin user (idempotent via upsert)
  const adminPasswordHash = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sreesoap.com' },
    update: {},
    create: {
      name: 'Sree Shop Owner',
      email: 'admin@sreesoap.com',
      phone: '9876543210',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });
  console.log(`  Admin ready: ${admin.email}`);

  // 2. Seed 4 Soap Categories
  const categoryData = [
    {
      name: 'Herbal & Ayurvedic',
      slug: 'herbal-ayurvedic',
      description: 'Traditional botanical soaps crafted with neem, tulsi, turmeric, and vetiver.',
    },
    {
      name: 'Moisturizing & Creamy',
      slug: 'moisturizing-creamy',
      description: 'Deeply nourishing cold-process bars enriched with goat milk, shea butter, and almond oil.',
    },
    {
      name: 'Exfoliating & Detox',
      slug: 'exfoliating-detox',
      description: 'Gentle pore-cleansing bars infused with activated charcoal, coffee grounds, and oats.',
    },
    {
      name: 'Floral & Luxury',
      slug: 'floral-luxury',
      description: 'Aromatic small-batch soaps scented with sandalwood, jasmine, saffron, and rose petals.',
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories[cat.slug] = record.id;
  }
  console.log(`  Categories ready: ${Object.keys(categories).length}`);

  // 3. Seed 10 Handmade Soaps
  const soaps = [
    {
      categorySlug: 'herbal-ayurvedic',
      name: 'Neem & Tulsi Purifying Bar',
      slug: 'neem-tulsi-purifying-bar',
      description: 'Cold-pressed antibacterial herbal soap ideal for daily deep cleansing.',
      ingredients: 'Cold-pressed coconut oil, neem leaf extract, holy basil (tulsi), olive oil, castor oil',
      scent: 'Fresh Herbal Neem',
      skinType: 'Oily & Acne-Prone',
      benefits: 'Helps clear blemishes, soothes irritation, and controls excess oil',
      weightGrams: 100,
      price: '160.00',
      stockQty: 35,
    },
    {
      categorySlug: 'herbal-ayurvedic',
      name: 'Kasturi Turmeric Glow Soap',
      slug: 'kasturi-turmeric-glow-soap',
      description: 'Wild kasturi manjal blended with virgin coconut oil for natural radiance.',
      ingredients: 'Kasturi turmeric, coconut oil, shea butter, sweet almond oil, vitamin E',
      scent: 'Warm Earthy Turmeric',
      skinType: 'All Skin Types',
      benefits: 'Brightens dull skin, evens skin tone, gentle natural glow',
      weightGrams: 100,
      price: '185.00',
      stockQty: 28,
    },
    {
      categorySlug: 'herbal-ayurvedic',
      name: 'Vetiver & Aloe Cooling Bar',
      slug: 'vetiver-aloe-cooling-bar',
      description: 'Refreshing summer bar infused with root vetiver and pure aloe vera gel.',
      ingredients: 'Vetiver root infusion, aloe vera gel, coconut oil, sesame oil, glycerin',
      scent: 'Earthy Vetiver (Khus)',
      skinType: 'Sensitive & Normal',
      benefits: 'Cools sun-exposed skin, hydrates gently, calming earthy aroma',
      weightGrams: 100,
      price: '175.00',
      stockQty: 22,
    },
    {
      categorySlug: 'moisturizing-creamy',
      name: 'Pure Goat Milk & Honey Soap',
      slug: 'pure-goat-milk-honey-soap',
      description: 'Ultra-creamy lathering soap crafted with farm-fresh goat milk and raw forest honey.',
      ingredients: 'Fresh goat milk, raw honey, shea butter, olive oil, coconut oil',
      scent: 'Mild Sweet Honey',
      skinType: 'Dry & Sensitive',
      benefits: 'Locks in moisture, softens rough patches, gentle enough for daily use',
      weightGrams: 110,
      price: '210.00',
      stockQty: 30,
    },
    {
      categorySlug: 'moisturizing-creamy',
      name: 'Shea Butter & Oatmeal Comfort Bar',
      slug: 'shea-butter-oatmeal-comfort-bar',
      description: 'Unscented soothing bar packed with colloidal oats and unrefined shea butter.',
      ingredients: 'Unrefined shea butter, colloidal oatmeal, olive oil, sweet almond oil',
      scent: 'Unscented Natural',
      skinType: 'Very Dry & Sensitive',
      benefits: 'Calms dry itchy skin, restores moisture barrier without artificial fragrance',
      weightGrams: 110,
      price: '195.00',
      stockQty: 18,
    },
    {
      categorySlug: 'moisturizing-creamy',
      name: 'Cocoa Butter & Vanilla Cream Soap',
      slug: 'cocoa-butter-vanilla-cream-soap',
      description: 'Rich, velvety bathing bar with raw cocoa butter and warm Madagascar vanilla.',
      ingredients: 'Raw cocoa butter, coconut oil, castor oil, vanilla bean extract',
      scent: 'Warm Vanilla Cocoa',
      skinType: 'Dry & Normal',
      benefits: 'Deeply conditions skin and leaves a subtle warm scent',
      weightGrams: 100,
      price: '220.00',
      stockQty: 25,
    },
    {
      categorySlug: 'exfoliating-detox',
      name: 'Activated Bamboo Charcoal Detox Bar',
      slug: 'activated-bamboo-charcoal-detox-bar',
      description: 'Deep-cleansing detox bar with food-grade bamboo charcoal and tea tree essential oil.',
      ingredients: 'Activated bamboo charcoal, tea tree oil, coconut oil, olive oil, kaolin clay',
      scent: 'Crisp Tea Tree & Mint',
      skinType: 'Oily & Combination',
      benefits: 'Draws out impurities, unclogs pores, leaves skin refreshed',
      weightGrams: 100,
      price: '190.00',
      stockQty: 40,
    },
    {
      categorySlug: 'exfoliating-detox',
      name: 'South Indian Coffee Scrub Soap',
      slug: 'south-indian-coffee-scrub-soap',
      description: 'Energizing morning scrub bar made with finely ground Chikmagalur Arabica coffee.',
      ingredients: 'Roasted Arabica coffee grounds, coconut oil, shea butter, cinnamon leaf oil',
      scent: 'Rich Roasted Coffee',
      skinType: 'Normal & Oily',
      benefits: 'Buffs away dead skin cells, boosts circulation, wakes up tired skin',
      weightGrams: 100,
      price: '180.00',
      stockQty: 15,
    },
    {
      categorySlug: 'floral-luxury',
      name: 'Mysore Sandalwood & Saffron Bar',
      slug: 'mysore-sandalwood-saffron-bar',
      description: 'Signature luxury soap infused with authentic sandalwood powder and Kashmiri saffron.',
      ingredients: 'Sandalwood powder, Kashmiri saffron strands, almond oil, shea butter, coconut oil',
      scent: 'Classic Mysore Sandalwood',
      skinType: 'All Skin Types',
      benefits: 'Promotes radiant complexion with a long-lasting temple-grade sandalwood aroma',
      weightGrams: 120,
      price: '295.00',
      stockQty: 3, // Intentionally low stock to test Admin Dashboard low-stock alert
    },
    {
      categorySlug: 'floral-luxury',
      name: 'Rose Petal & Pink Clay Soap',
      slug: 'rose-petal-pink-clay-soap',
      description: 'Delicate French pink clay and crushed Damascus rose petals for silky-smooth skin.',
      ingredients: 'French pink clay, rose water, dried rose petals, olive oil, sweet almond oil',
      scent: 'Soft Damascus Rose',
      skinType: 'Normal & Sensitive',
      benefits: 'Gently polishes skin while keeping it soft, supple, and lightly perfumed',
      weightGrams: 100,
      price: '240.00',
      stockQty: 20,
    },
  ];

  for (const soap of soaps) {
    const { categorySlug, ...productFields } = soap;
    await prisma.product.upsert({
      where: { slug: soap.slug },
      update: {
        ...productFields,
        categoryId: categories[categorySlug],
      },
      create: {
        ...productFields,
        categoryId: categories[categorySlug],
      },
    });
  }
  console.log(`  Products ready: ${soaps.length}`);
  console.log('Seed complete!');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
