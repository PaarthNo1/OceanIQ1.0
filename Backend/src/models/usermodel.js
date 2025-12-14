const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({

    Name: {
        type: String,
        required: true,
    },
    Emailid: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        immutable: true,
    },
    password: {
        type: String
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    firebase_uid: {
        type: String,
        required: false,
        index: true
    },
    profile_pic_url: {
        type: String
    },
    recentSearches: [
        {
            query: { type: String, required: true },
            timestamp: { type: Date, default: Date.now }
        }
    ],
    savedLocations: [
        {
            name: { type: String, required: true },
            lat: { type: Number, required: true },
            lon: { type: Number, required: true },
            timestamp: { type: Date, default: Date.now }
        }
    ],
    isSubscribed: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

const User = mongoose.models.User || mongoose.model("User", userSchema);
module.exports = User;

