const User = require('../Models/usermodel');
const Subscriber = require('../Models/subscriber');

const subscribe = async (req, res) => {
    try {
        const { email } = req.body;
        const userId = req.user ? req.user._id : null;

        if (userId) {
            await User.findByIdAndUpdate(userId, { isSubscribed: true }, { new: true });
            return res.status(200).json({ message: "Subscribed successfully!", isSubscribed: true });
        }

        if (email) {
            const user = await User.findOneAndUpdate({ Emailid: email }, { isSubscribed: true }, { new: true });
            if (user) {
                return res.status(200).json({ message: "Subscribed successfully!", isSubscribed: true });
            }

            await Subscriber.findOneAndUpdate(
                { email },
                { email, isActive: true },
                { upsert: true, new: true }
            );
            return res.status(200).json({ message: "Subscribed successfully!", isSubscribed: true });
        }

        res.status(400).json({ message: "Email is required." });
    } catch (error) {
        console.error("Error subscribing:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const unsubscribe = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findByIdAndUpdate(userId, { isSubscribed: false }, { new: true });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "Unsubscribed successfully.", isSubscribed: false });
    } catch (error) {
        console.error("Error unsubscribing:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getSubscriptionStatus = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ isSubscribed: user.isSubscribed || false });
    } catch (error) {
        console.error("Error fetching subscription status:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

module.exports = {
    subscribe,
    unsubscribe,
    getSubscriptionStatus
};
