const mongoose = require('mongoose');

const CampaignStateSchema = new mongoose.Schema({
    name: { type: String, default: 'ss1' },
    remainingSlots: { type: Number, default: 100 }
});

module.exports = mongoose.model('CampaignState', CampaignStateSchema);