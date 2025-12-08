import React, { useState } from 'react';
import { X, Mail, Lock, Wallet, UserPlus, LogIn } from 'lucide-react';
import { API_URL } from '../constants'; // Import API_URL

const AuthModal = ({ onClose, onLoginSuccess }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLoginView) {
                // LOGIN API
                const res = await fetch(`${API_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: formData.email, password: formData.password })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Đăng nhập thất bại");
                
                onLoginSuccess(data); // data gồm {token, user}

            } else {
                // REGISTER API
                if (formData.password !== formData.confirmPassword) throw new Error("Mật khẩu không khớp");
                
                const res = await fetch(`${API_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: formData.email, password: formData.password })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Đăng ký thất bại");

                alert("Đăng ký thành công! Hãy đăng nhập.");
                setIsLoginView(true);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#1e2329] w-full max-w-md rounded-2xl border border-zinc-700 shadow-2xl overflow-hidden relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X className="w-6 h-6" /></button>
                <div className="p-8 pb-0 text-center">
                    <h2 className="text-2xl font-bold text-white mb-2">{isLoginView ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
                </div>
                <div className="p-8 space-y-6">
                    <div className="flex bg-zinc-900 p-1 rounded-lg mb-6">
                        <button onClick={() => setIsLoginView(true)} className={`flex-1 py-2 text-sm font-bold rounded-md ${isLoginView ? 'bg-[#2b3139] text-white' : 'text-zinc-500'}`}>Đăng nhập</button>
                        <button onClick={() => setIsLoginView(false)} className={`flex-1 py-2 text-sm font-bold rounded-md ${!isLoginView ? 'bg-[#2b3139] text-white' : 'text-zinc-500'}`}>Đăng ký</button>
                    </div>
                    <form onSubmit={handleAuth} className="space-y-4">
                        <div className="relative"><Mail className="absolute left-3 top-3 w-5 h-5 text-zinc-500"/><input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-[#0b0e11] border border-zinc-700 rounded-lg py-2.5 pl-10 text-white" placeholder="Email"/></div>
                        <div className="relative"><Lock className="absolute left-3 top-3 w-5 h-5 text-zinc-500"/><input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full bg-[#0b0e11] border border-zinc-700 rounded-lg py-2.5 pl-10 text-white" placeholder="Mật khẩu"/></div>
                        {!isLoginView && <div className="relative"><Lock className="absolute left-3 top-3 w-5 h-5 text-zinc-500"/><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="w-full bg-[#0b0e11] border border-zinc-700 rounded-lg py-2.5 pl-10 text-white" placeholder="Xác nhận mật khẩu"/></div>}
                        {error && <div className="text-red-500 text-xs p-2 text-center">{error}</div>}
                        <button type="submit" disabled={loading} className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2">{loading ? "Đang xử lý..." : (isLoginView ? 'Đăng nhập' : 'Đăng ký')}</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;