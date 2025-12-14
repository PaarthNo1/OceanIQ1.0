import React, { useEffect } from 'react';
import { X, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router';

const CustomToast = ({ message, onClose, showSignIn = false }) => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed top-24 right-6 z-50 animate-in fade-in slide-in-from-right-5 duration-300">
            <div className="bg-[#04293A]/90 backdrop-blur-md text-white px-6 py-4 rounded-xl shadow-2xl border border-white/10 flex items-center gap-4 min-w-[320px]">
                <div className="flex-1">
                    <p className="text-sm font-medium">{message}</p>
                </div>

                {showSignIn && (
                    <button
                        onClick={() => navigate('/signin')}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-xs font-semibold"
                    >
                        <LogIn className="w-3 h-3" />
                        Sign In
                    </button>
                )}

                <button
                    onClick={onClose}
                    className="text-white/60 hover:text-white transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default CustomToast;
