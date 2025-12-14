import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Mail, Lock, User, KeyRound, Loader2, CheckCircle } from 'lucide-react';
import signup from "../Assets/sign.jpg";
import logo from "../Assets/Oceanlogo2.svg";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from "react-router";

import { useDispatch, useSelector } from "react-redux";
import { user_register, social_login_thunk } from "../Redux/slices/authslice";
import { signInWithGoogle } from '../utils/firebase';
import axios_Client from '../utils/axios';
import toast from 'react-hot-toast';

const signinschema = z.object({
  Name: z.string().min(3, "plz enter a valid Name"),
  Emailid: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  confirmPassword: z.string().min(8, "Confirm Password must be at least 8 characters long"),
  otp: z.string().length(6, "OTP must be 6 digits"),
})
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });


export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const { register, handleSubmit, watch, trigger, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(signinschema),
    mode: "onBlur",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const navigate = useNavigate();
  const dispatch = useDispatch();


  const { is_authenticated, loading, error } = useSelector((state) => state.auth);


  useEffect(() => {
    if (is_authenticated) navigate("/");
  }, [is_authenticated, navigate]);


  const handleGoogleSignup = async (signInProvider) => {
    try {
      const result = await signInProvider();
      const idToken = await result.user.getIdToken();
      dispatch(social_login_thunk(idToken));
    } catch (err) {
      console.error("Social login failed", err);
    }
  };

  const handleSendOTP = async () => {
    const email = getValues("Emailid");
    const isEmailValid = await trigger("Emailid");

    if (!isEmailValid || !email) {
      toast.error("Please enter a valid email address first.");
      return;
    }

    try {
      setOtpLoading(true);
      await axios_Client.post('/user/emailVerification', { Emailid: email });
      setOtpSent(true);
      setTimer(60);
      toast.success("OTP sent successfully! Please check your email.");
    } catch (error) {
      console.error("Error sending OTP:", error);
      toast.error(error.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      console.log(data)
      dispatch(user_register(data));
    } catch (err) {
      alert("Unable to sign in. Incorrect email or password.");
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#013D47] via-[#046371] to-[#013D47] p-4 overflow-hidden relative">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full">
          <img
            src={signup}
            alt="Ocean background"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className={`w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-1000 transform ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        <div className="flex flex-col md:flex-row">
          <div className={`md:w-1/2 relative p-12 flex flex-col justify-center items-center text-white overflow-hidden transition-all duration-1000 delay-300 animate-in slide-in-from-left duration-700 fade-in ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full'}`}>
            <div className="absolute inset-0">
              <img
                src={signup}
                alt="Ocean background"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#013D47]/90 to-[#046371]/80"></div>
            </div>

            <div className="relative z-10 text-center">
              <div className="mb-8 flex justify-center animate-in zoom-in duration-500 delay-200">
                <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
                  <img
                    src={logo}
                    alt="logo"
                    className="w-18 h-18 object-cover"
                  />
                </div>
              </div>

              <h1 className="text-4xl font-bold mb-4 tracking-wide animate-in slide-in-from-bottom-4 duration-500 delay-300">OCEAN IQ</h1>

              <div className="space-y-4 mt-8 animate-in slide-in-from-bottom-4 duration-500 delay-400">
                <h2 className="text-2xl font-semibold">Join Our Journey</h2>
                <p className="text-[#DAE6EF] text-lg leading-relaxed">
                  Dive into the world's most comprehensive ocean data platform
                </p>
                <div className="flex items-center justify-center space-x-2 text-[#6DB3C3] mt-6">
                  <div className="w-2 h-2 bg-[#6DB3C3] rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-[#6DB3C3] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-[#6DB3C3] rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>

              <div className="mt-12 text-sm text-[#DAE6EF] animate-in slide-in-from-bottom-4 duration-500 delay-500">
                <p>Explore • Analyze • Discover</p>
              </div>
            </div>
          </div>

          <div className={`md:w-1/2 p-12 transition-all duration-1000 delay-500 animate-in slide-in-from-right duration-700 fade-in ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}>
            <div className="max-w-md mx-auto">
              <h2 className="text-3xl font-bold text-[#013D47] mb-2 animate-in slide-in-from-top-4 duration-500 delay-200">Create Account</h2>
              <p className="text-gray-600 mb-8 animate-in slide-in-from-top-4 duration-500 delay-300">Start exploring ocean data today</p>



              <button
                className="w-full flex items-center justify-center gap-3 cursor-pointer bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 mb-6 animate-in slide-in-from-bottom-4 duration-500 delay-400"
                type="button"
                onClick={() => handleGoogleSignup(signInWithGoogle)}

              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>

              <div className="relative flex items-center justify-center mb-6 animate-in slide-in-from-bottom-4 duration-500 delay-500">
                <div className="border-t border-gray-300 flex-grow"></div>
                <span className="px-4 text-sm text-gray-500">OR</span>
                <div className="border-t border-gray-300 flex-grow"></div>
              </div>





              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                <div className="relative group animate-in slide-in-from-bottom-4 duration-500 delay-600">
                  <label className="block text-sm font-medium text-[#013D47] mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#046371] w-5 h-5" />
                    <input
                      {...register("Name", { required: "Full name is required" })}
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300"
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.Name && <p className="text-red-500 text-sm">{errors.Name.message}</p>}
                </div>

                <div className="animate-in slide-in-from-bottom-4 duration-500 delay-700">
                  <label className="block text-sm font-medium text-[#013D47] mb-2">Email Address</label>
                  <div className="flex gap-2">
                    <div className="relative flex-grow">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#046371] w-5 h-5" />
                      <input
                        {...register("Emailid", { required: "Email is required" })}
                        type="email"
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300"
                        placeholder="Enter your email"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendOTP}
                      disabled={otpLoading || timer > 0}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 flex items-center justify-center min-w-[100px] ${timer > 0
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-[#046371] text-white hover:bg-[#013D47] shadow-md hover:shadow-lg'
                        }`}
                    >
                      {otpLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : timer > 0 ? (
                        `${timer}s`
                      ) : (
                        otpSent ? "Resend" : "Send OTP"
                      )}
                    </button>
                  </div>
                  {errors.Emailid && <p className="text-red-500 text-sm mt-1">{errors.Emailid.message}</p>}
                </div>

                {otpSent && (
                  <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <label className="block text-sm font-medium text-[#013D47] mb-2">Enter OTP</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-[#046371] w-5 h-5" />
                      <input
                        {...register("otp", { required: "OTP is required" })}
                        type="text"
                        maxLength={6}
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300 tracking-widest font-mono"
                        placeholder="Enter 6-digit OTP"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600">
                        {watch("otp")?.length === 6 && <CheckCircle className="w-5 h-5" />}
                      </div>
                    </div>
                    {errors.otp && <p className="text-red-500 text-sm mt-1">{errors.otp.message}</p>}
                    <p className="text-xs text-gray-500 mt-1">
                      We sent a verification code to your email.
                    </p>
                  </div>
                )}

                <div className="animate-in slide-in-from-bottom-4 duration-500 delay-800">
                  <label className="block text-sm font-medium text-[#013D47] mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#046371] w-5 h-5" />
                    <input
                      {...register("password", { required: "Password is required" })}
                      type={showPassword ? "text" : "password"}
                      className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300"
                      placeholder="Create a password"
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#046371] transition-colors" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
                </div>

                <div className="animate-in slide-in-from-bottom-4 duration-500 delay-900">
                  <label className="block text-sm font-medium text-[#013D47] mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#046371] w-5 h-5" />
                    <input
                      {...register("confirmPassword", {
                        required: "Please confirm your password",
                        validate: (value) => value === watch("password") || "Passwords does not match"
                      })}
                      type={showConfirmPassword ? "text" : "password"}
                      className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-[#046371] focus:outline-none transition-all duration-300"
                      placeholder="Confirm your password"
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#046371] transition-colors" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={!otpSent}
                  className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 mt-8 animate-in slide-in-from-bottom-4 duration-500 delay-1000 ${otpSent
                    ? 'bg-gradient-to-r from-[#046371] to-[#6DB3C3] text-white hover:shadow-lg transform hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  {otpSent ? "Sign Up" : "Verify Email to Sign Up"}
                </button>

                <div className="text-center mt-6 animate-in slide-in-from-bottom-4 duration-500 delay-1100">
                  <p className="text-gray-600">
                    Already have an account?{' '}
                    <a href="/signin" className="text-[#046371] hover:text-[#013D47] font-semibold transition-colors">
                      Sign In
                    </a>
                  </p>
                </div>

              </form>


              <p className="text-xs text-gray-500 text-center mt-8 animate-in fade-in duration-500 delay-1000">
                By signing up, you agree to our{' '}
                <a href="#" className="text-[#046371] hover:underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#" className="text-[#046371] hover:underline">Privacy Policy</a>
              </p>


            </div>
          </div>

        </div>
      </div>
    </div >
  );
}