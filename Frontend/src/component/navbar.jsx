import React, { useState, useEffect } from "react";
import { Search, User, ChevronDown, Menu, X, Sparkles, LogOut, Trash2, UserCircle, AlertTriangle, Key, Lock } from "lucide-react";
import { IoLanguageSharp } from "react-icons/io5";
import logo from "../Assets/Oceanlogo2.svg";
import "aos/dist/aos.css";
import { Link } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { user_logout, user_delete, check_auth } from "../Redux/slices/authslice";

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, type = "danger" }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden scale-100 animate-in zoom-in-95 duration-200 border border-gray-100">
                <div className="p-6 text-center">
                    <div className={`mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center ${type === 'danger' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                        <AlertTriangle className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                    <p className="text-gray-500 text-sm mb-8 leading-relaxed">{message}</p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            className={`px-5 py-2.5 text-sm font-semibold text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${type === 'danger'
                                ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30'
                                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30'
                                }`}
                        >
                            Confirm
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function OceanNavbar({ onMenuClick, isSidebarOpen }) {
    const [searchFocused, setSearchFocused] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

    const [openMenu, setOpenMenu] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const { is_authenticated, loading, error, user } = useSelector((state) => state.auth);
    console.log(user);


    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { t } = useTranslation();
    const { i18n } = useTranslation();

    const changeLang = (lang) => {
        i18n.changeLanguage(lang);
        setLanguageMenuOpen(false);
    };

    const handleLogout = () => {
        setShowLogoutConfirm(false);
        dispatch(user_logout())
            .unwrap()
            .then(() => {
                dispatch(check_auth());
                navigate('/');
            })
            .catch((err) => console.error('Logout failed', err));
    };

    const handleDelete = () => {
        setShowDeleteConfirm(false);
        dispatch(user_delete())
            .unwrap()
            .then(() => {
                dispatch(check_auth());
                navigate('/');
            })
            .catch((err) => console.error('Delete failed', err));
    };

    return (
        <div className="absolute w-full z-40 ">
            <style>{`
                @keyframes float-wave {
                    0%, 100% { transform: translateY(0px) translateX(0); }
                    25% { transform: translateY(-3px) translateX(2px); }
                    50% { transform: translateY(0px) translateX(4px); }
                    75% { transform: translateY(-3px) translateX(2px); }
                }
                
                @keyframes shimmer {
                    0% { background-position: -200% center; }
                    100% { background-position: 200% center; }
                }
                
                .shimmer-text {
                    background: linear-gradient(
                        90deg,
                        rgba(255,255,255,0.8) 0%,
                        rgba(255,255,255,1) 50%,
                        rgba(255,255,255,0.8) 100%
                    );
                    background-size: 200% auto;
                    background-clip: text;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    animation: shimmer 3s linear infinite;
                }
                
                .float-wave {
                    animation: float-wave 3s ease-in-out infinite;
                }
            `}</style>

            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 sm:h-18 md:h-20">
                    
                    <button
                        onClick={onMenuClick}
                        className="md:hidden p-2 mr-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <div
                        className="flex items-center gap-1 sm:gap-2   cursor-pointer group relative z-10 flex-shrink-0"
                        data-aos="fade-right"
                        data-aos-delay="100"
                    >
                        <div
                            className={`transition duration-200 inline-flex gap-2 items-center ${isSidebarOpen
                                ? "invisible pointer-events-none select-none"
                                : "visible"
                                }`}
                        >
                            <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-teal-500/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-full scale-150" />

                            <div className="relative float-wave">
                                <img
                                    src={logo}
                                    alt="OceanIQ Logo"
                                    className="w-10 h-10 sm:w-12 sm:h-12 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 drop-shadow-2xl"
                                />
                                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/40 to-blue-600/40 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full" />
                            </div>

                            <div className="relative">
                                <span className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
                                    <span className="text-white">CEAN</span>
                                    <span className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] ml-1">IQ</span>
                                </span>
                                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-teal-400 group-hover:w-full transition-all duration-500 shadow-lg shadow-cyan-500/50" />
                            </div>
                        </div>

                    </div>


                    <div
                        className="hidden md:flex flex-1 justify-center px-4 lg:px-8"
                        data-aos="fade-down"
                        data-aos-delay="200"
                    >
                        <div
                            onClick={() => navigate('/search', { state: { focus: true } })}
                            className={`relative flex items-center gap-2 lg:gap-3 bg-white/95 backdrop-blur-md rounded-xl lg:rounded-2xl shadow-lg transition-all duration-300 cursor-pointer w-full max-w-xs lg:max-w-md ${searchFocused
                                ? "ring-2 ring-cyan-400 shadow-cyan-400/30 scale-105"
                                : "hover:shadow-xl"
                                }`}
                        >
                            <Search
                                className={`w-4 h-4 lg:w-5 lg:h-5 ml-3 lg:ml-4 transition-colors duration-300 ${searchFocused ? "text-cyan-500" : "text-gray-400"
                                    }`}
                            />
                            <input
                                type="text"
                                onFocus={() => setSearchFocused(true)}
                                onBlur={() => setSearchFocused(false)}
                                className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 py-2 lg:py-3 pr-3 lg:pr-4 text-xs lg:text-sm font-medium w-full"
                                placeholder="Ask about Ocean Data..."
                            />
                            {searchFocused && (
                                <div className="absolute right-3 lg:right-4 flex items-center gap-2">
                                    <kbd className="px-1.5 lg:px-2 py-0.5 lg:py-1 text-xs bg-gray-100 rounded border border-gray-300 text-gray-600">
                                        Enter
                                    </kbd>
                                </div>
                            )}
                        </div>
                    </div>

                    <div
                        className="flex items-center gap-2 sm:gap-3 flex-shrink-0"
                        data-aos="fade-left"
                        data-aos-delay="300"
                    >
                        
                        <div className="relative hidden sm:block">

                            <button
                                onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                                className="p-2 lg:p-2.5 hover:bg-white/15 rounded-lg lg:rounded-xl cursor-pointer transition-all duration-300 group backdrop-blur-sm border border-white/20 hover:border-white/40"
                            >
                                <IoLanguageSharp className="w-4 h-4 lg:w-5 lg:h-5 text-white group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300" />
                            </button>

                            {languageMenuOpen && (
                                <div className="absolute right-0 mt-2 w-28 sm:w-32 bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200 cursor-pointer">

                                    <button
                                        onClick={() => {
                                            changeLang("en");
                                            setLanguageMenuOpen(false);
                                        }}
                                        className="w-full px-3 sm:px-4 py-2 text-left text-xs sm:text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                    >
                                        English
                                    </button>

                                    <button
                                        onClick={() => {
                                            changeLang("hi");
                                            setLanguageMenuOpen(false);
                                        }}
                                        className="w-full px-3 sm:px-4 py-2 text-left text-xs sm:text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                    >
                                        हिन्दी
                                    </button>

                                </div>
                            )}

                        </div>

                        {is_authenticated ? (
                            <div className="relative">
                                <div
                                    onClick={() => setOpenMenu(!openMenu)}
                                    className="hidden sm:flex items-center gap-3 px-2 py-1.5 pr-4 rounded-full bg-white/10 border border-white/20 cursor-pointer backdrop-blur-md hover:bg-white/20 transition-all duration-300"
                                >
                                    <img
                                        src={
                                            user?.profile_pic_url ||
                                            "https://cdn-icons-png.flaticon.com/128/149/149071.png"
                                        }
                                        alt="Profile"
                                        className="w-9 h-9 rounded-full border-2 border-white/30 object-cover"
                                    />

                                    <ChevronDown className={`w-4 h-4 text-white/70 transition-transform duration-300 ${openMenu ? 'rotate-180' : ''}`} />
                                </div>

                                {openMenu && (
                                    <div className="absolute right-0 mt-3 w-64 bg-[#012A3A]/95 backdrop-blur-xl text-white rounded-2xl shadow-2xl py-2 z-50 border border-white/10 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">

                                        <div className="px-5 py-4 border-b border-white/10 bg-white/5">
                                            <p className="text-sm font-medium text-white truncate">{user?.Name || user?.name || "User Name"}</p>
                                            <p className="text-xs text-cyan-300 truncate mt-0.5">{user?.Emailid || user?.email || "user@example.com"}</p>
                                        </div>

                                        <div className="py-2">
                                            <button className="flex items-center gap-3 px-5 py-2.5 hover:bg-white/10 w-full text-left transition-colors group">
                                                <UserCircle className="w-4 h-4 text-cyan-400 group-hover:text-white transition-colors" />
                                                <span className="text-sm text-gray-200 group-hover:text-white">Profile</span>
                                            </button>

                                            {user?.setpassword ? (
                                                <Link to="/change-password">
                                                    <button className="flex items-center gap-3 px-5 py-2.5 hover:bg-white/10 w-full text-left transition-colors group">
                                                        <Lock className="w-4 h-4 text-cyan-400 group-hover:text-white transition-colors" />
                                                        <span className="text-sm text-gray-200 group-hover:text-white">Change Password</span>
                                                    </button>
                                                </Link>
                                            ) : (
                                                <Link to="/set-password">
                                                    <button className="flex items-center gap-3 px-5 py-2.5 hover:bg-white/10 w-full text-left transition-colors group">
                                                        <Key className="w-4 h-4 text-cyan-400 group-hover:text-white transition-colors" />
                                                        <span className="text-sm text-gray-200 group-hover:text-white">Set Password</span>
                                                    </button>
                                                </Link>
                                            )}

                                            <button
                                                onClick={() => {
                                                    setOpenMenu(false);
                                                    setShowDeleteConfirm(true);
                                                }}
                                                className="flex items-center gap-3 px-5 py-2.5 hover:bg-white/10 w-full text-left transition-colors group">
                                                <Trash2 className="w-4 h-4 text-red-400 group-hover:text-red-300 transition-colors" />
                                                <span className="text-sm text-gray-200 group-hover:text-white">Delete Account</span>
                                            </button>

                                            <div className="h-px bg-white/10 my-2 mx-4"></div>

                                            <button
                                                onClick={() => {
                                                    setOpenMenu(false);
                                                    setShowLogoutConfirm(true);
                                                }}
                                                className="flex items-center gap-3 px-5 py-2.5 hover:bg-red-500/20 w-full text-left transition-colors group"
                                            >
                                                <LogOut className="w-4 h-4 text-red-400 group-hover:text-red-300 transition-colors" />
                                                <span className="text-sm text-red-300 group-hover:text-red-200">Logout</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            
                            <Link to="/signin">
                                <button
                                    className="hidden sm:flex items-center gap-1.5 lg:gap-2 px-3 sm:px-4 lg:px-6 py-2 lg:py-2.5 rounded-full border-2 border-white/40 text-white 
                                bg-white/10 backdrop-blur-md hover:bg-white hover:text-[#004A64] hover:border-white
                                transition-all duration-300 font-semibold text-xs sm:text-sm lg:text-base shadow-lg hover:shadow-2xl hover:scale-105 group cursor-pointer"
                                >
                                    <User className="w-3 h-3 sm:w-4 sm:h-4 group-hover:rotate-12 transition-transform" />
                                    <span>Sign In</span>
                                </button>
                            </Link>


                        )}

                        {user?.role === "admin" && (
                            <Link to="/admin">
                                <button
                                    className="hidden sm:flex items-center gap-1.5 lg:gap-2 px-3 sm:px-4 lg:px-6 py-2 lg:py-2.5 rounded-full border-2  border-white/40 text-white 
                                bg-white/10 backdrop-blur-md hover:bg-white hover:text-[#004A64] hover:border-white
                                transition-all duration-300 font-semibold text-xs sm:text-sm lg:text-base shadow-lg hover:shadow-2xl hover:scale-105 group cursor-pointer"
                                >
                                    <User className="w-3 h-3 sm:w-4 sm:h-4 group-hover:rotate-12 transition-transform" />
                                    <span className="">Admin</span>
                                </button>
                            </Link>
                        )}

                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden p-2 hover:bg-white/15 rounded-lg lg:rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/20"
                        >
                            {mobileMenuOpen ? (
                                <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            ) : (
                                <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden bg-gradient-to-b from-[#004A64] to-[#257487] border-t border-white/10 backdrop-blur-xl">
                    <div className="px-3 sm:px-4 py-4 sm:py-6 space-y-3">
                        
                        <div className="mb-3 sm:mb-4">
                            <div className="flex items-center gap-2 sm:gap-3 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl shadow-lg px-3 sm:px-4 py-2.5 sm:py-3">
                                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" />
                                <input
                                    type="text"
                                    className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 text-xs sm:text-sm min-w-0"
                                    placeholder="Ask about Ocean Data..."
                                />
                            </div>
                        </div>

                        <div className="sm:hidden">
                            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white font-semibold border border-white/30 hover:bg-white/20 transition-all duration-300">
                                <IoLanguageSharp className="w-4 h-4" />
                                <span className="text-sm">Language</span>
                            </button>
                        </div>

                        <div className="pt-3 sm:pt-4 border-t border-white/10 space-y-3">
                            <button className="w-full flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white text-[#004A64] font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300">
                                <User className="w-4 h-4" />
                                <span>Sign In</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmationModal
                isOpen={showLogoutConfirm}
                onClose={() => setShowLogoutConfirm(false)}
                onConfirm={handleLogout}
                title="Sign Out"
                message="Are you sure you want to sign out? You will need to sign in again to access your account."
                type="danger"
            />

            <ConfirmationModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={handleDelete}
                title="Delete Account"
                message="Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost."
                type="danger"
            />
        </div>
    );
}
