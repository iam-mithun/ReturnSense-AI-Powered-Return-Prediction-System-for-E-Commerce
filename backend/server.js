require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');

const seedDatabase = require('./seed');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const app = express();
app.use(cors());
app.use(express.json());

let mongoServer;

const startServer = async () => {
    try {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();

        await mongoose.connect(uri);

        console.log('Connected to In-Memory MongoDB');

        await seedDatabase();

        app.get('/api/users', async (req, res) => {
            const users = await User.find();
            res.json(users);
        });

        app.get('/api/products', async (req, res) => {
            const products = await Product.find();
            res.json(products);
        });

        app.post('/api/predict-return', async (req, res) => {
            try {
                const mlResponse = await fetch('http://localhost:5000/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(req.body)
                });
                const data = await mlResponse.json();
                res.json(data);
            } catch (error) {
                console.error('Error calling ML API:', error);
                res.status(500).json({ error: 'Failed to predict return. Is ML API running?' });
            }
        });

        app.post('/api/orders', async (req, res) => {
            try {
                const order = new Order({
                    orderId: `ORD-${Date.now()}`,
                    userId: req.body.userId,
                    productId: req.body.productId,
                    predictedReturnProbability: req.body.predictedReturnProbability,
                });

                await User.findOneAndUpdate(
                    { userId: req.body.userId },
                    { $inc: { totalPurchases: 1 } }
                );

                await order.save();
                res.json(order);
            } catch (error) {
                console.error('Error saving order', error);
                res.status(500).json({ error: 'Failed to save order' });
            }
        });

        app.get('/api/analytics', async (req, res) => {
            const orders = await Order.find().sort({ orderDate: -1 });
            res.json({
                totalOrders: orders.length,
                orders
            });
        });

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Node Server is running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Error starting server setup', error);
    }
};

startServer();
