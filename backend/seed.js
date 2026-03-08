const User = require('./models/User');
const Product = require('./models/Product');

const seedDatabase = async () => {
    console.log('Seeding database...');

    await User.deleteMany({});
    await Product.deleteMany({});

    const users = [
        { userId: 'USR001', name: 'Alice Smith', totalPurchases: 12, totalReturns: 1 },
        { userId: 'USR002', name: 'Bob Johnson', totalPurchases: 5, totalReturns: 3 },
        { userId: 'USR003', name: 'Charlie Brown', totalPurchases: 20, totalReturns: 0 },
        { userId: 'USR004', name: 'Diana Prince', totalPurchases: 2, totalReturns: 2 }
    ];

    const products = [
        { productId: 'PRD001', name: 'Wireless Headphones', category: 'Electronics', price: 150, deliveryDays: 2 },
        { productId: 'PRD002', name: 'Running Shoes', category: 'Apparel', price: 80, deliveryDays: 5 },
        { productId: 'PRD003', name: 'Coffee Maker', category: 'Home', price: 60, deliveryDays: 3 },
        { productId: 'PRD004', name: 'Gaming Mouse', category: 'Electronics', price: 40, deliveryDays: 2 },
        { productId: 'PRD005', name: 'Yoga Mat', category: 'Fitness', price: 25, deliveryDays: 4 },
        { productId: 'PRD006', name: 'Smart Watch', category: 'Electronics', price: 200, deliveryDays: 1 }
    ];

    await User.insertMany(users);
    await Product.insertMany(products);

    console.log('Database seeded successfully.');
};

module.exports = seedDatabase;
