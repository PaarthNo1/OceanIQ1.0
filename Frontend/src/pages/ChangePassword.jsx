import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import axios from '../utils/axios';
import oceanback from "../Assets/background.jpeg";
import logo from "../Assets/Oceanlogo2.svg";
import AOS from "aos";
import "aos/dist/aos.css";

const ChangePassword = () => {
    const navigate = useNavigate();
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [mounted, setMounted] = useState(false);

    const { register, handleSubmit, watch, formState: { errors }, reset } = useForm();

    const newPassword = watch('newPassword');

    useEffect(() => {
        setMounted(true);
        AOS.init({
            duration: 1000,
            once: true,
            mirror: false,
            disable: false,
            startEvent: 'load'
        });
        AOS.refresh();
    }, []);

    const onSubmit = async (data) => {
        setIsLoading(true);
        setServerError('');
        setSuccessMessage('');

        try {
            const response = await axios.post('/user/change-password', {
                oldPassword: data.currentPassword,
                newPassword: data.newPassword
            });

            setSuccessMessage('Password changed successfully!');
            reset();
            setTimeout(() => {
                navigate('/');
            }, 2000);
        } catch (error) {
            setServerError(error.response?.data?.message || 'Failed to change password. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#013D47] via-[#046371] to-[#013D47] p-4 overflow-hidden relative">
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-0 w-full h-full">
                    <img src={oceanback} alt="Ocean background" className="w-full h-full object-cover" />
                </div>
            </div>

            <div className={`w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-1000 transform ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
                <div className="flex flex-col md:flex-row">

                    <div data-aos="fade-right" className={`md:w-1/2 relative p-12 flex flex-col justify-center items-center text-white overflow-hidden transition-all duration-1000 delay-300 ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full'}`}>
                        <div className="absolute inset-0">
                            <img src={oceanback} alt="Ocean background" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-br from-[#013D47]/90 to-[#046371]/80"></div>
                        </div>

                        <div className="relative z-10 text-center">
                            <div className="mb-8 flex justify-center" data-aos="zoom-in" data-aos-delay="200">
                                <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
                                    <img src={logo} alt="Logo" className="w-18 h-18 object-cover" />
                                </div>
                            </div>

                            <h1 className="text-4xl font-bold mb-4 tracking-wide" data-aos="fade-up" data-aos-delay="300">OCEAN IQ</h1>

                            <div className="space-y-4 mt-8" data-aos="fade-up" data-aos-delay="400">
                                <h2 className="text-2xl font-semibold">Update Password</h2>
                                <p className="text-[#DAE6EF] text-lg leading-relaxed">
                                    Keep your account secure by regularly updating your password.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div data-aos="fade-left" className={`md:w-1/2 p-12 transition-all duration-1000 delay-500 ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}>
                        <div className="max-w-md mx-auto">
                            <button
                                onClick={() => navigate(-1)}
                                className="flex items-center gap-2 text-gray-500 hover:text-[#046371] transition-colors group mb-6 text-sm"
                            >
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                <span>Back</span>
                            </button>

                            <h2 className="text-3xl font-bold text-[#013D47] mb-2" data-aos="fade-down" data-aos-delay="200">Change Password</h2>
                            <p className="text-gray-600 mb-8" data-aos="fade-down" data-aos-delay="300">Please enter your current password and a new strong password.</p>

                            {serverError && (
                                <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-100 flex items-start gap-3 text-red-600">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm">{serverError}</p>
                                </div>
                            )}

                            {successMessage && (
                                <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-100 flex items-start gap-3 text-green-600">
                                    <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm">{successMessage}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                                <div className="relative group" data-aos="fade-up" data-aos-delay="600">
                                    <label className="block text-sm font-medium text-[#013D47] mb-2">Current Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#046371] w-5 h-5" />
                                        <input
                                            type={showCurrentPassword ? "text" : "password"}
                                            {...register("currentPassword", { required: "Current password is required" })}
                                            className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300 text-gray-700"
                                            placeholder="Enter current password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#046371] hover:text-[#013D47] transition-colors"
                                        >
                                            {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    {errors.currentPassword && <p className="text-red-500 text-sm mt-1">{errors.currentPassword.message}</p>}
                                </div>

                                <div className="relative group" data-aos="fade-up" data-aos-delay="700">
                                    <label className="block text-sm font-medium text-[#013D47] mb-2">New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#046371] w-5 h-5" />
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            {...register("newPassword", {
                                                required: "New password is required",
                                                minLength: { value: 6, message: "Password must be at least 6 characters" }
                                            })}
                                            className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300 text-gray-700"
                                            placeholder="Enter new password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#046371] hover:text-[#013D47] transition-colors"
                                        >
                                            {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    {errors.newPassword && <p className="text-red-500 text-sm mt-1">{errors.newPassword.message}</p>}
                                </div>

                                <div className="relative group" data-aos="fade-up" data-aos-delay="800">
                                    <label className="block text-sm font-medium text-[#013D47] mb-2">Confirm New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#046371] w-5 h-5" />
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            {...register("confirmPassword", {
                                                required: "Please confirm your password",
                                                validate: value => value === newPassword || "Passwords do not match"
                                            })}
                                            className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300 text-gray-700"
                                            placeholder="Confirm new password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#046371] hover:text-[#013D47] transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full cursor-pointer bg-gradient-to-r from-[#046371] to-[#6DB3C3] text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Updating...
                                        </span>
                                    ) : (
                                        "Update Password"
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChangePassword;
