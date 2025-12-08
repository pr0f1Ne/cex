const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    pair: String,
    side: String, // 'buy' | 'sell'
    type: String, // 'limit' | 'market'
    price: Number,
    amount: Number,
    total: Number,
    status: { type: String, default: 'Filled' },
    time: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);