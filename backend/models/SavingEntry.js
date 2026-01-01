const mongoose = require('mongoose');

const savingEntrySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0.01, 'Amount must be greater than 0']
    },
    date: {
        type: Date,
        required: true,
        index: true
    },
    note: {
        type: String,
        maxlength: [200, 'Note cannot exceed 200 characters'],
        default: ''
    }
}, {
    timestamps: true
});

// Compound index for efficient queries
savingEntrySchema.index({ userId: 1, date: -1 });

// Ensure only one entry per user per day
savingEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('SavingEntry', savingEntrySchema);
