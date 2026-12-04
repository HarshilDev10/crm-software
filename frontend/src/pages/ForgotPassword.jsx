import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiShield, FiLock, FiCheck, FiArrowRight, FiArrowLeft, FiAlertCircle } from 'react-icons/fi';
import api from '../utils/RoutingApi';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState('');
    const [passwords, setPasswords] = useState({
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        if (!location.state?.email) {
            navigate('/login');
            // Delay toast slightly to ensure it shows on login page
            setTimeout(() => toast.error("Please enter your email on the login page first"), 100);
        }
    }, [location, navigate]);

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/forgot-password', { email });
            toast.success("OTP sent to your email!");
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/verify-otp', { email, otp });
            toast.success("OTP verified!");
            setStep(3);
        } catch (err) {
            toast.error(err.response?.data?.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            return toast.error("Passwords do not match");
        }
        setLoading(true);
        try {
            await api.post('/reset-password', {
                email,
                otp,
                newPassword: passwords.newPassword
            });
            toast.success("Password reset successful!");
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 font-sans">
<<<<<<< HEAD
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-100 relative overflow-hidden">
=======
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 border border-slate-100 relative overflow-hidden">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
                    <div
                        className="h-full bg-blue-600 transition-all duration-500 ease-out"
                        style={{ width: `${(step / 3) * 100}%` }}
                    ></div>
                </div>

                {/* Back to Login */}
                {step === 1 && (
                    <Link to="/login" className="flex items-center gap-2 text-slate-400 hover:text-slate-600 text-sm font-bold mb-8 transition-colors group w-fit">
                        <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back to Login
                    </Link>
                )}

                {/* STEP 1: EMAIL */}
                {step === 1 && (
                    <div className="animate-fadeIn">
                        <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-blue-600 shadow-inner">
                            <FiMail size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Forgot Password?</h1>
                        <p className="text-slate-500 mb-8 font-medium leading-relaxed">No worries! Enter your registered email and we'll send you an OTP to reset it.</p>

                        <form onSubmit={handleSendOtp} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Email Address</label>
                                <div className="relative group">
                                    <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        type="email"
                                        required
                                        readOnly={!!location.state?.email}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@company.com"
                                        className={`w-full pl-12 pr-4 py-4 border rounded-2xl outline-none transition-all font-semibold ${location.state?.email
                                                ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                                                : 'bg-slate-50 border-slate-100 text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:bg-white'
                                            }`}
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <>Send OTP <FiArrowRight /></>}
                            </button>
                        </form>
                    </div>
                )}

                {/* STEP 2: OTP */}
                {step === 2 && (
                    <div className="animate-fadeIn">
                        <button onClick={() => setStep(1)} className="flex items-center gap-2 text-slate-400 hover:text-slate-600 text-sm font-bold mb-8 transition-colors group w-fit">
                            <FiArrowLeft /> Change Email
                        </button>
                        <div className="bg-amber-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-amber-600 shadow-inner">
                            <FiShield size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Verify Identity</h1>
                        <p className="text-slate-500 mb-8 font-medium leading-relaxed">We've sent a 6-digit code to <span className="text-slate-800 font-bold">{email}</span>. Enter it below to continue.</p>

                        <form onSubmit={handleVerifyOtp} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Enter OTP Code</label>
                                <div className="relative group">
                                    <FiShield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={20} />
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                        placeholder="000000"
<<<<<<< HEAD
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-all font-bold text-xl sm:text-2xl tracking-[0.35em] text-center"
=======
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white transition-all font-black text-2xl tracking-[12px] text-center"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <>Verify OTP <FiCheck /></>}
                            </button>
                            <p className="text-center text-xs text-slate-400 font-bold">Didn't receive code? <button type="button" onClick={handleSendOtp} className="text-blue-600 hover:underline">Resend</button></p>
                        </form>
                    </div>
                )}

                {/* STEP 3: NEW PASSWORD */}
                {step === 3 && (
                    <div className="animate-fadeIn">
                        <div className="bg-emerald-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-emerald-600 shadow-inner">
                            <FiLock size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Set New Password</h1>
                        <p className="text-slate-500 mb-8 font-medium leading-relaxed">Your identity has been verified. Choose a strong new password for your account.</p>

                        <form onSubmit={handleResetPassword} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">New Password</label>
                                    <div className="relative group">
                                        <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
                                        <input
                                            type="password"
                                            required
                                            value={passwords.newPassword}
                                            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                            placeholder="••••••••"
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-semibold"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Confirm Password</label>
                                    <div className="relative group">
                                        <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
                                        <input
                                            type="password"
                                            required
                                            value={passwords.confirmPassword}
                                            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                            placeholder="••••••••"
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-semibold"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Reset Password"}
                            </button>
                        </form>
                    </div>
                )}

                {/* Visual Decoration */}
                <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-slate-50 rounded-full blur-3xl -z-10 opacity-60"></div>
                <div className="absolute -top-12 -left-12 w-32 h-32 bg-blue-50 rounded-full blur-3xl -z-10 opacity-60"></div>
            </div>
        </div>
    );
};

export default ForgotPassword;
