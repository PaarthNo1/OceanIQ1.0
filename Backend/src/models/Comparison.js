const mongoose = require('mongoose');

const DatasetSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true,
        trim: true
    },
    color: {
        type: String,
        required: true,
        match: /^#([0-9a-f]{3}){1,2}$/i 
    },
    queryText: {
        type: String,
        trim: true
    },
    searchParams: {
        type: mongoose.Schema.Types.Mixed, 
        required: true
    }
}, { _id: false }); 

const ComparisonSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    datasets: {
        type: [DatasetSchema],
        validate: [
            {
                validator: function (v) {
                    return Array.isArray(v) && v.length > 0;
                },
                message: 'A comparison must have at least one dataset'
            }
        ]
    },
    isPublic: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

ComparisonSchema.index({ userId: 1, updatedAt: -1 });

const Comparison = mongoose.model('Comparison', ComparisonSchema);

module.exports = Comparison;
