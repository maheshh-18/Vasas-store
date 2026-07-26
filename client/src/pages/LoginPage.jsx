import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { Flame, Lock, Mail, User, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

const LoginPage = () => {
    const [activeTab, setActiveTab] = useState('login');
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login, register, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (activeTab === 'login') {
                await login(formData.email, formData.password);
            } else {
                await register(formData.name, formData.email, formData.password);
            }
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed');
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setError('');
        try {
            if (!credentialResponse?.credential) {
                setError('Google did not return a sign-in credential. Try again.');
                return;
            }

            const decoded = jwtDecode(credentialResponse.credential);
            const { sub, email, name, picture } = decoded;

            if (!sub || !email) {
                console.error('[Google login] Missing fields in token', decoded);
                setError('Google account is missing email or user id. Use a different Google account.');
                return;
            }

            await loginWithGoogle({
                googleId: sub,
                email,
                name: name || email.split('@')[0],
                avatar: picture || '',
            });
            navigate('/');
        } catch (err) {
            const serverMsg = err.response?.data?.message;
            const serverDetail = err.response?.data?.error;
            console.error('[Google login] Failed:', err.response?.data || err.message);
            setError(
                serverMsg
                    ? serverDetail
                        ? `${serverMsg} (${serverDetail})`
                        : serverMsg
                    : err.message || 'Google login failed. Is the server running?'
            );
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4 pt-20">
            <div className="max-w-md w-full bg-card-bg rounded-3xl border border-[#222] p-8 shadow-2xl">
                <div className="flex flex-col items-center gap-2 mb-8">
                    <Flame className="text-primary-gold" size={40} fill="currentColor" />
                    <h1 className="text-4xl font-bebas text-primary-gold tracking-widest">Vāsas</h1>
                    <p className="text-sm text-text-light/50 font-inter tracking-wide">Where Style Meets Soul</p>
                </div>

                <div className="flex bg-[#0a0a0a] rounded-xl p-1 mb-8 border border-[#222]">
                    <button 
                        type="button"
                        onClick={() => setActiveTab('login')}
                        className={`flex-1 py-2 rounded-lg font-bebas text-xl transition-all ${activeTab === 'login' ? 'bg-primary-gold text-background' : 'text-text-light/40 hover:text-text-light'}`}
                    >
                        LOGIN
                    </button>
                    <button 
                        type="button"
                        onClick={() => setActiveTab('signup')}
                        className={`flex-1 py-2 rounded-lg font-bebas text-xl transition-all ${activeTab === 'signup' ? 'bg-primary-gold text-background' : 'text-text-light/40 hover:text-text-light'}`}
                    >
                        SIGN UP
                    </button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl mb-6 flex items-center gap-2 text-sm font-medium">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {activeTab === 'signup' && (
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light/30" size={18} />
                            <input 
                                required
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Full Name"
                                className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl py-4 pl-12 pr-4 text-text-light focus:border-primary-gold outline-none transition-all placeholder:text-text-light/20"
                            />
                        </div>
                    )}
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light/30" size={18} />
                        <input 
                            required
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Email Address"
                            className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl py-4 pl-12 pr-4 text-text-light focus:border-primary-gold outline-none transition-all placeholder:text-text-light/20"
                        />
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light/30" size={18} />
                        <input 
                            required
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder={activeTab === 'login' ? 'Password' : 'Password (choose a strong password)'}
                            className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl py-4 pl-12 pr-12 text-text-light focus:border-primary-gold outline-none transition-all placeholder:text-text-light/20"
                            autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-text-light/40 hover:text-primary-gold hover:bg-white/5 transition-colors"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    <button className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-4 rounded-xl mt-2 uppercase tracking-widest transition-all">
                        {activeTab === 'login' ? 'Login' : 'Create Account'}
                    </button>
                </form>

                <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#222]"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-card-bg px-4 text-text-light/20 tracking-widest font-bold">OR</span></div>
                </div>

                <div className="flex justify-center">
                    <GoogleLogin 
                        onSuccess={handleGoogleSuccess}
                        onError={() => {
                            console.error('[Google login] GoogleLogin widget error');
                            setError('Google sign-in was cancelled or blocked. Check VITE_GOOGLE_CLIENT_ID and authorized origins.');
                        }}
                        theme="filled_black"
                        shape="pill"
                        text="continue_with"
                    />
                </div>
                {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                    <p className="text-[10px] text-text-light/30 text-center mt-4 uppercase tracking-wider">
                        Set VITE_GOOGLE_CLIENT_ID in client/.env (see Google Cloud Console).
                    </p>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
