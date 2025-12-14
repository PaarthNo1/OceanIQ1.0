const mongoose = require('mongoose');

const savedSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    sessionName: {
        type: String,
        required: true,
        trim: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    queries: [{
        queryText: {
            type: String,
            required: true
        },
        aiSummary: {
            type: String
        },
        searchParams: {
            type: Object // Flexible object for Lat, Lon, Depth, etc.
        },
        stats: {
            mean: Number,
            max: Number,
            min: Number,
            count: Number
        },
        snapshotData: {
            type: Array, 
            default: []
        }
    }]
});

const SavedSession = mongoose.model('SavedSession', savedSessionSchema);

module.exports = SavedSession;
