import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

const seedCategories = [
  {
    name: 'Electronics & Audio',
    description: 'Headphones, speakers, monitors, and everyday tech essentials.',
  },
  {
    name: 'Office Furniture',
    description: 'Ergonomic chairs, standing desks, lamps, and workspace organizers.',
  },
  {
    name: 'Accessories & Gear',
    description: 'Keyboards, mice, backpacks, docks, and cable management.',
  },
  {
    name: 'Smart Home',
    description: 'Connected lighting, air quality monitors, thermostats, and plugs.',
  },
  {
    name: 'Networking & Storage',
    description: 'Wi-Fi routers, portable SSDs, NAS drives, and Ethernet hubs.',
  },
];

const getSeedProducts = (catMap) => [
  {
    name: 'Apex Wireless Noise-Cancelling Headphones',
    sku: 'AUD-1001',
    description:
      'Studio-grade active noise cancelling headphones with 40-hour battery life, multipoint Bluetooth 5.3, and memory-foam ear cushions for all-day focus.',
    category: catMap['Electronics & Audio'],
    price: 229.99,
    quantity: 38,
    lowStockThreshold: 10,
    image: { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'UltraSharp 27" 4K IPS Monitor',
    sku: 'MON-1002',
    description:
      'Crisp 27-inch UHD IPS display with 99% sRGB accuracy, 65W USB-C power delivery, and an adjustable ergonomic pivot stand.',
    category: catMap['Electronics & Audio'],
    price: 449.0,
    quantity: 8,
    lowStockThreshold: 10,
    image: { url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Sonora Portable Bluetooth Speaker',
    sku: 'SPK-1003',
    description:
      'Compact waterproof speaker delivering 360-degree balanced sound with 18 hours of playback and stereo pairing.',
    category: catMap['Electronics & Audio'],
    price: 89.5,
    quantity: 54,
    lowStockThreshold: 12,
    image: { url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'ErgoMesh Pro Task Chair',
    sku: 'FUR-2001',
    description:
      'Breathable high-back mesh office chair with dynamic lumbar support, 4D armrests, and smooth dual-wheel casters.',
    category: catMap['Office Furniture'],
    price: 379.0,
    quantity: 14,
    lowStockThreshold: 6,
    image: { url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Walnut Dual-Motor Standing Desk',
    sku: 'FUR-2002',
    description:
      'Solid walnut desktop paired with quiet dual electric motors, 4 height presets, and an integrated under-desk cable tray.',
    category: catMap['Office Furniture'],
    price: 599.0,
    quantity: 4,
    lowStockThreshold: 5,
    image: { url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Halo Architect LED Desk Lamp',
    sku: 'FUR-2003',
    description:
      'Flicker-free dimmable LED desk lamp with stepless color temperature control and brushed aluminum cantilever arm.',
    category: catMap['Office Furniture'],
    price: 68.0,
    quantity: 42,
    lowStockThreshold: 10,
    image: { url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'KeyChrono 75% Mechanical Keyboard',
    sku: 'ACC-3001',
    description:
      'Hot-swappable gasket-mounted mechanical keyboard featuring tactile switches, PBT keycaps, and tri-mode wireless connectivity.',
    category: catMap['Accessories & Gear'],
    price: 139.0,
    quantity: 27,
    lowStockThreshold: 8,
    image: { url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Precision Wireless Ergonomic Mouse',
    sku: 'ACC-3002',
    description:
      'Contoured productivity mouse with hyper-fast mag-scroll wheel, 8000 DPI sensor, and USB-C quick charging.',
    category: catMap['Accessories & Gear'],
    price: 79.99,
    quantity: 61,
    lowStockThreshold: 15,
    image: { url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Nomad Weatherproof Commuter Backpack',
    sku: 'ACC-3003',
    description:
      'Minimalist 22L recycled nylon backpack with suspended 16-inch laptop compartment, hidden luggage sleeve, and YKK zippers.',
    category: catMap['Accessories & Gear'],
    price: 119.0,
    quantity: 0,
    lowStockThreshold: 8,
    image: { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Lumina Smart Ambient Light Strip',
    sku: 'SMH-4001',
    description:
      '5-meter Wi-Fi RGBWW light strip compatible with voice assistants, scheduling, and warm-to-cool white scenes.',
    category: catMap['Smart Home'],
    price: 45.0,
    quantity: 75,
    lowStockThreshold: 15,
    image: { url: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'Velocity 2TB Portable NVMe SSD',
    sku: 'NET-5001',
    description:
      'Pocket-sized aluminum NVMe SSD delivering up to 1,050 MB/s read/write speeds with hardware AES encryption.',
    category: catMap['Networking & Storage'],
    price: 169.99,
    quantity: 19,
    lowStockThreshold: 8,
    image: { url: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
  {
    name: 'MeshWave Tri-Band Wi-Fi 6E Router',
    sku: 'NET-5002',
    description:
      'High-capacity AXE5400 router covering up to 3,000 sq. ft. with 2.5Gbps WAN port and zero-drop roaming.',
    category: catMap['Networking & Storage'],
    price: 215.0,
    quantity: 7,
    lowStockThreshold: 8,
    image: { url: 'https://images.unsplash.com/photo-1544197151-b92ad7c44890?auto=format&fit=crop&w=800&q=80', publicId: '' },
  },
];

function monthsAgo(n, day = 12) {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  d.setDate(day);
  return d;
}

async function seed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB. Seeding demo data...');

    // Upsert users
    let admin = await User.findOne({ email: 'admin@smartstock.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Sarah Admin',
        email: 'admin@smartstock.com',
        password: 'AdminPassword123!',
        role: 'admin',
        phone: '+1 (555) 201-8899',
        isActive: true,
        isVerified: true,
        address: {
          street: '100 Commerce Blvd',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'USA',
        },
      });
    }

    let customer1 = await User.findOne({ email: 'customer@smartstock.com' });
    if (!customer1) {
      customer1 = await User.create({
        name: 'Alex Morgan',
        email: 'customer@smartstock.com',
        password: 'UserPassword123!',
        role: 'user',
        phone: '+1 (555) 398-4410',
        isActive: true,
        isVerified: true,
        address: {
          street: '742 Evergreen Ave',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'USA',
        },
      });
    }

    let customer2 = await User.findOne({ email: 'maya.patel@example.com' });
    if (!customer2) {
      customer2 = await User.create({
        name: 'Maya Patel',
        email: 'maya.patel@example.com',
        password: 'UserPassword123!',
        role: 'user',
        phone: '+1 (555) 740-1122',
        isActive: true,
        isVerified: true,
        address: {
          street: '215 Oakwood Lane',
          city: 'Chicago',
          state: 'IL',
          postalCode: '60601',
          country: 'USA',
        },
      });
    }

    // Categories
    const catMap = {};
    for (const c of seedCategories) {
      let cat = await Category.findOne({ name: c.name });
      if (!cat) {
        cat = await Category.create(c);
      }
      catMap[cat.name] = cat._id;
    }

    // Products
    const prodMap = {};
    for (const p of getSeedProducts(catMap)) {
      let prod = await Product.findOne({ sku: p.sku });
      if (!prod) {
        prod = await Product.create(p);
      }
      prodMap[prod.sku] = prod;
    }

    // Sample Orders (only if empty)
    const existingOrders = await Order.countDocuments();
    if (existingOrders === 0) {
      const sampleOrders = [
        {
          orderNumber: 'ORD-DEMO-1001',
          user: customer1._id,
          items: [
            {
              product: prodMap['AUD-1001']._id,
              name: prodMap['AUD-1001'].name,
              sku: 'AUD-1001',
              image: prodMap['AUD-1001'].image.url,
              price: prodMap['AUD-1001'].price,
              quantity: 1,
              subtotal: prodMap['AUD-1001'].price,
            },
            {
              product: prodMap['ACC-3002']._id,
              name: prodMap['ACC-3002'].name,
              sku: 'ACC-3002',
              image: prodMap['ACC-3002'].image.url,
              price: prodMap['ACC-3002'].price,
              quantity: 2,
              subtotal: Number((prodMap['ACC-3002'].price * 2).toFixed(2)),
            },
          ],
          subtotalAmount: 389.97,
          shippingFee: 0,
          taxAmount: 19.5,
          totalAmount: 409.47,
          status: 'Delivered',
          paymentMethod: 'Card',
          shippingAddress: { fullName: customer1.name, phone: customer1.phone, ...customer1.address },
          createdAt: monthsAgo(3, 8),
          statusHistory: [
            { status: 'Pending', note: 'Order placed.', updatedBy: customer1._id, updatedAt: monthsAgo(3, 8) },
            { status: 'Processing', note: 'Packed at warehouse.', updatedBy: admin._id, updatedAt: monthsAgo(3, 9) },
            { status: 'Shipped', note: 'Dispatched via Express Courier.', updatedBy: admin._id, updatedAt: monthsAgo(3, 10) },
            { status: 'Delivered', note: 'Signed by recipient.', updatedBy: admin._id, updatedAt: monthsAgo(3, 12) },
          ],
        },
        {
          orderNumber: 'ORD-DEMO-1002',
          user: customer2._id,
          items: [
            {
              product: prodMap['FUR-2002']._id,
              name: prodMap['FUR-2002'].name,
              sku: 'FUR-2002',
              image: prodMap['FUR-2002'].image.url,
              price: prodMap['FUR-2002'].price,
              quantity: 1,
              subtotal: prodMap['FUR-2002'].price,
            },
          ],
          subtotalAmount: 599.0,
          shippingFee: 0,
          taxAmount: 29.95,
          totalAmount: 628.95,
          status: 'Delivered',
          paymentMethod: 'Bank Transfer',
          shippingAddress: { fullName: customer2.name, phone: customer2.phone, ...customer2.address },
          createdAt: monthsAgo(2, 15),
          statusHistory: [
            { status: 'Pending', note: 'Order placed.', updatedBy: customer2._id, updatedAt: monthsAgo(2, 15) },
            { status: 'Delivered', note: 'Delivered and assembled.', updatedBy: admin._id, updatedAt: monthsAgo(2, 20) },
          ],
        },
        {
          orderNumber: 'ORD-DEMO-1003',
          user: customer1._id,
          items: [
            {
              product: prodMap['MON-1002']._id,
              name: prodMap['MON-1002'].name,
              sku: 'MON-1002',
              image: prodMap['MON-1002'].image.url,
              price: prodMap['MON-1002'].price,
              quantity: 1,
              subtotal: prodMap['MON-1002'].price,
            },
            {
              product: prodMap['ACC-3001']._id,
              name: prodMap['ACC-3001'].name,
              sku: 'ACC-3001',
              image: prodMap['ACC-3001'].image.url,
              price: prodMap['ACC-3001'].price,
              quantity: 1,
              subtotal: prodMap['ACC-3001'].price,
            },
          ],
          subtotalAmount: 588.0,
          shippingFee: 0,
          taxAmount: 29.4,
          totalAmount: 617.4,
          status: 'Shipped',
          paymentMethod: 'Card',
          shippingAddress: { fullName: customer1.name, phone: customer1.phone, ...customer1.address },
          createdAt: monthsAgo(1, 18),
          statusHistory: [
            { status: 'Pending', note: 'Order placed.', updatedBy: customer1._id, updatedAt: monthsAgo(1, 18) },
            { status: 'Processing', note: 'Quality check complete.', updatedBy: admin._id, updatedAt: monthsAgo(1, 19) },
            { status: 'Shipped', note: 'In transit with tracking #SS-88412.', updatedBy: admin._id, updatedAt: monthsAgo(1, 20) },
          ],
        },
        {
          orderNumber: 'ORD-DEMO-1004',
          user: customer2._id,
          items: [
            {
              product: prodMap['SPK-1003']._id,
              name: prodMap['SPK-1003'].name,
              sku: 'SPK-1003',
              image: prodMap['SPK-1003'].image.url,
              price: prodMap['SPK-1003'].price,
              quantity: 2,
              subtotal: 179.0,
            },
          ],
          subtotalAmount: 179.0,
          shippingFee: 12,
          taxAmount: 8.95,
          totalAmount: 199.95,
          status: 'Processing',
          paymentMethod: 'COD',
          shippingAddress: { fullName: customer2.name, phone: customer2.phone, ...customer2.address },
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          statusHistory: [
            { status: 'Pending', note: 'Order placed.', updatedBy: customer2._id, updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
            { status: 'Processing', note: 'Preparing items for dispatch.', updatedBy: admin._id, updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
          ],
        },
        {
          orderNumber: 'ORD-DEMO-1005',
          user: customer1._id,
          items: [
            {
              product: prodMap['NET-5001']._id,
              name: prodMap['NET-5001'].name,
              sku: 'NET-5001',
              image: prodMap['NET-5001'].image.url,
              price: prodMap['NET-5001'].price,
              quantity: 1,
              subtotal: prodMap['NET-5001'].price,
            },
            {
              product: prodMap['SMH-4001']._id,
              name: prodMap['SMH-4001'].name,
              sku: 'SMH-4001',
              image: prodMap['SMH-4001'].image.url,
              price: prodMap['SMH-4001'].price,
              quantity: 2,
              subtotal: 90.0,
            },
          ],
          subtotalAmount: 259.99,
          shippingFee: 0,
          taxAmount: 13.0,
          totalAmount: 272.99,
          status: 'Pending',
          paymentMethod: 'Card',
          shippingAddress: { fullName: customer1.name, phone: customer1.phone, ...customer1.address },
          createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
          statusHistory: [
            { status: 'Pending', note: 'Awaiting warehouse confirmation.', updatedBy: customer1._id, updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000) },
          ],
        },
        {
          orderNumber: 'ORD-DEMO-1006',
          user: customer2._id,
          items: [
            {
              product: prodMap['FUR-2003']._id,
              name: prodMap['FUR-2003'].name,
              sku: 'FUR-2003',
              image: prodMap['FUR-2003'].image.url,
              price: prodMap['FUR-2003'].price,
              quantity: 1,
              subtotal: prodMap['FUR-2003'].price,
            },
          ],
          subtotalAmount: 68.0,
          shippingFee: 12,
          taxAmount: 3.4,
          totalAmount: 83.4,
          status: 'Cancelled',
          stockRestored: true,
          paymentMethod: 'COD',
          shippingAddress: { fullName: customer2.name, phone: customer2.phone, ...customer2.address },
          createdAt: monthsAgo(0, 2),
          statusHistory: [
            { status: 'Pending', note: 'Order placed.', updatedBy: customer2._id, updatedAt: monthsAgo(0, 2) },
            { status: 'Cancelled', note: 'Customer requested cancellation before dispatch.', updatedBy: admin._id, updatedAt: monthsAgo(0, 3) },
          ],
        },
      ];

      await Order.insertMany(sampleOrders);
      console.log(`Inserted ${sampleOrders.length} sample orders.`);
    }

    console.log('\nSeed completed successfully!');
    console.log('-------------------------------------------');
    console.log('Admin Login:    admin@smartstock.com    / AdminPassword123!');
    console.log('Customer Login: customer@smartstock.com / UserPassword123!');
    console.log('-------------------------------------------');
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
