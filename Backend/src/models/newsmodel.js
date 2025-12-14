const mongoose = require('mongoose');
const { Schema } = mongoose;

const newsSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    excerpt: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        trim: true
    },
    image: {
        type: String,
        default: ""
    },
    category: {
        type: String,
        enum: ["Announcement", "Platform", "Research", "Deployment", "Event"],
        default: "Announcement"
    },
    tags: {
        type: [String],
        default: []
    },
    publisher: {
        type: String,
        default: "OceanIQ"
    },
    readTime: {
        type: String,
        default: "5 min read"
    }
}, { timestamps: true });

const News = mongoose.model("News", newsSchema);
module.exports = News;
