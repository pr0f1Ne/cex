const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // Thêm trường UID (Unique, số 9 chữ số)
    uid: { type: String, unique: true, sparse: true }, 
    
    username: { type: String, default: 'User' },
    email: { type: String, unique: true, sparse: true },
    password: { type: String },
    address: { type: String, unique: true, sparse: true },
    fullName: { type: String, default: '' },
    phone: { type: String, default: '' },
    level: { type: String, default: 'Member' },
    
    wallet: {
        usdt: { type: Number, default: 0 },
        apt: { type: Number, default: 0 },
        btc: { type: Number, default: 0 },
        eth: { type: Number, default: 0 },
        sol: { type: Number, default: 0 }
    },

    campaign: {
        volume: { type: Number, default: 0 },
        hasRewarded: { type: Boolean, default: false }
    },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);