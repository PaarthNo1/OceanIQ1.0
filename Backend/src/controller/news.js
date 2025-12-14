const Newsmodel = require('../models/newsmodel.js');
const uploadOnCloudinary = require("../database/cloudinary.js");
const User = require('../Models/usermodel.js');
const Subscriber = require('../Models/subscriber.js');
const { sendNewsNotification } = require('../emailservice/newsSubscription.js');

const createPost = async (req, res) => {
    try {
        const { title, excerpt, content, category, tags, publisher, readTime } = req.body;

        let imageUrl = "";
        if (req.file) {
            imageUrl = await uploadOnCloudinary(req.file.path);
        }

        let parsedTags = tags;
        if (typeof tags === 'string') {
            parsedTags = tags.split(',').map(tag => tag.trim());
        }

        const newPost = new Newsmodel({
            title,
            excerpt,
            content,
            category,
            tags: parsedTags,
            publisher: publisher || "OceanIQ",
            readTime: readTime || "5 min read",
            image: imageUrl
        });

        await newPost.save();

        try {
            const userSubscribers = await User.find({ isSubscribed: true }).select('Emailid');
            const guestSubscribers = await Subscriber.find({ isActive: true }).select('email');

            const userEmails = userSubscribers.map(user => user.Emailid);
            const guestEmails = guestSubscribers.map(sub => sub.email);

            const allEmails = [...new Set([...userEmails, ...guestEmails])];

            if (allEmails.length > 0) {
                sendNewsNotification(allEmails, newPost).catch(err => console.error("Failed to send notifications:", err));
            }
        } catch (emailError) {
            console.error("Error fetching subscribers:", emailError);
        }

        res.status(201).json({ message: "News created successfully", data: newPost });
    } catch (error) {
        console.error("Error creating news:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getNews = async (req, res) => {
    try {


        const news = await Newsmodel.find().sort({ createdAt: -1 });

        res.status(200).json(news);
    } catch (error) {
        console.error("Error fetching news:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getNewsById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(id)

        const news = await Newsmodel.findById(id);

        if (!news) {
            return res.status(404).json({ message: "News not found" });
        }

        res.status(200).json(news);
    } catch (error) {
        console.error("Error fetching news by ID:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const updateNews = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        console.log(req.body)

        if (req.file) {
            const imageUrl = await uploadOnCloudinary(req.file.path);
            updates.image = imageUrl;
        }

        if (updates.tags && typeof updates.tags === 'string') {
            updates.tags = updates.tags.split(',').map(tag => tag.trim());
        }

        const updatedNews = await Newsmodel.findByIdAndUpdate(id, updates, { new: true });

        if (!updatedNews) {
            return res.status(404).json({ message: "News not found" });
        }


        res.status(200).json({ message: "News updated successfully", data: updatedNews });
    } catch (error) {
        console.error("Error updating news:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const deleteNews = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedNews = await Newsmodel.findByIdAndDelete(id);

        if (!deletedNews) {
            return res.status(404).json({ message: "News not found" });
        }

        res.status(200).json({ message: "News deleted successfully" });
    } catch (error) {
        console.error("Error deleting news:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getRecommendedNews = async (req, res) => {
    try {
        const { id } = req.params;
        const currentNews = await Newsmodel.findById(id);

        if (!currentNews) {
            return res.status(404).json({ message: "News not found" });
        }

        const recommendations = await Newsmodel.find({
            category: currentNews.category,
            _id: { $ne: id }
        }).limit(3);

        res.status(200).json(recommendations);
    } catch (error) {
        console.error("Error fetching recommendations:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

module.exports = {
    createPost,
    getNews,
    getNewsById,
    updateNews,
    deleteNews,
    getRecommendedNews
};
