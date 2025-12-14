import { useState } from 'react';
import axios_Client from '../utils/axios';
import toast from 'react-hot-toast';

export default function useSubscription() {
    const [loading, setLoading] = useState(false);

    const subscribe = async (email) => {
        if (!email || !email.includes('@')) {
            toast.error("Please enter a valid email address.");
            return false;
        }

        setLoading(true);
        try {
            const response = await axios_Client.post('/subscription/subscribe', { email });
            toast.success(response.data.message || "Subscribed successfully!");
            return true;
        } catch (error) {
            console.error("Subscription error:", error);
            const msg = error.response?.data?.message || "Failed to subscribe. Please try again.";
            toast.error(msg);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { subscribe, loading };
}
