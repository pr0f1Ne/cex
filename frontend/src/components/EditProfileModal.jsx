import React, { useState } from 'react';
import { X, Save, Lock, User, Phone, AlertCircle } from 'lucide-react';

const EditProfileModal = ({ user, onClose, onUpdateUser }) => {
    // Chỉ cho phép sửa mật khẩu nếu là tài khoản thường (không phải Web3)
    const isWeb3User = user.level?.includes('Web3');

    const [formData, setFormData] = useState({
        // Nếu user đã có tên/sđt thì điền vào, nếu không thì để chuỗi rỗng
        fullName: user.fullName || '',
        phone: user.phone || '',
        newPassword: '',
        confirmPassword: '',
        oldPassword: '' 
    });

    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(''); // Xóa lỗi khi người dùng nhập lại
    };

    const handleSave = () => {
        setError('');

        // 1. VALIDATE SỐ ĐIỆN THOẠI (BẮT BUỘC 10 SỐ)
        // Regex: Chỉ chứa số (\d) và độ dài đúng 10 ký tự ({10})
        const phoneRegex = /^\d{10}$/;
        
        if (formData.phone) {
            if (!phoneRegex.test(formData.phone)) {
                return setError("Số điện thoại không hợp lệ! Yêu cầu phải là 10 chữ số.");
            }
        }

        // 2. VALIDATE MẬT KHẨU (Nếu có nhập đổi mật khẩu)
        if (formData.newPassword) {
            if (formData.newPassword !== formData.confirmPassword) {
                return setError("Mật khẩu mới không khớp!");
            }
            if (formData.newPassword.length < 6) {
                return setError("Mật khẩu phải từ 6 ký tự trở lên!");
            }
        }

        // 3. GỌI HÀM UPDATE (Truyền data ra ngoài App.jsx để gọi API)
        // Lưu ý: Nếu là user thường, Backend sẽ tự kiểm tra oldPassword
        onUpdateUser(formData);
        
        // Đóng modal sẽ được xử lý ở App.jsx sau khi API trả về thành công, 
        // hoặc đóng luôn ở đây tùy logic UX bạn muốn (ở đây tôi đóng luôn cho mượt)
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#1e2329] w-full max-w-md rounded-2xl border border-zinc-700 shadow-2xl overflow-hidden animate-fade-in-up relative">
                
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-zinc-700 bg-zinc-900">
                    <h2 className="text-xl font-bold text-white">Cài đặt tài khoản</h2>
                    <button onClick={onClose} className="p-1 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* Báo lỗi nếu có */}
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-xs font-bold flex items-center gap-2">
                            <AlertCircle className="w-4 h-4"/> {error}
                        </div>
                    )}

                    {/* Input Họ tên */}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Họ và tên</label>
                        <div className="flex items-center bg-[#0b0e11] border border-zinc-700 rounded-lg px-3 h-11 focus-within:border-blue-500 transition-colors">
                            <User className="w-4 h-4 text-zinc-500 mr-3"/>
                            <input 
                                name="fullName" 
                                value={formData.fullName} 
                                onChange={handleChange} 
                                className="bg-transparent text-white w-full outline-none text-sm placeholder-zinc-600" 
                                placeholder="Ví dụ: Nguyễn Văn A"
                            />
                        </div>
                    </div>

                    {/* Input SĐT (Có validate) */}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Số điện thoại</label>
                        <div className="flex items-center bg-[#0b0e11] border border-zinc-700 rounded-lg px-3 h-11 focus-within:border-blue-500 transition-colors">
                            <Phone className="w-4 h-4 text-zinc-500 mr-3"/>
                            <input 
                                name="phone" 
                                type="number" // Ép kiểu số trên mobile
                                value={formData.phone} 
                                onChange={handleChange} 
                                className="bg-transparent text-white w-full outline-none text-sm placeholder-zinc-600" 
                                placeholder="Nhập 10 chữ số (VD: 0912345678)"
                            />
                        </div>
                    </div>

                    {/* Phần đổi mật khẩu (Ẩn nếu là Web3 User) */}
                    {!isWeb3User && (
                        <>
                            <div className="border-t border-zinc-800 my-2 pt-4">
                                <h3 className="text-sm font-bold text-yellow-500 mb-3">Đổi mật khẩu</h3>
                                <div className="space-y-3">
                                    <input 
                                        type="password" 
                                        name="newPassword" 
                                        value={formData.newPassword} 
                                        onChange={handleChange} 
                                        className="w-full bg-[#0b0e11] border border-zinc-700 rounded-lg px-3 h-10 text-white text-sm outline-none focus:border-yellow-500 transition-colors placeholder-zinc-600" 
                                        placeholder="Mật khẩu mới (Bỏ qua nếu không đổi)"
                                    />
                                    <input 
                                        type="password" 
                                        name="confirmPassword" 
                                        value={formData.confirmPassword} 
                                        onChange={handleChange} 
                                        className="w-full bg-[#0b0e11] border border-zinc-700 rounded-lg px-3 h-10 text-white text-sm outline-none focus:border-yellow-500 transition-colors placeholder-zinc-600" 
                                        placeholder="Xác nhận mật khẩu mới"
                                    />
                                </div>
                            </div>

                            {/* Mật khẩu cũ để xác thực */}
                            <div className="bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
                                <label className="text-xs font-bold text-blue-400 block mb-1">Xác thực thay đổi (*)</label>
                                <div className="flex items-center bg-[#0b0e11] border border-blue-900/50 rounded-lg px-3 h-10">
                                    <Lock className="w-4 h-4 text-blue-500 mr-2"/>
                                    <input 
                                        type="password" 
                                        name="oldPassword" 
                                        value={formData.oldPassword} 
                                        onChange={handleChange} 
                                        className="bg-transparent text-white w-full outline-none text-sm placeholder-zinc-600" 
                                        placeholder="Nhập mật khẩu hiện tại để lưu"
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <button 
                        onClick={handleSave} 
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
                    >
                        <Save className="w-4 h-4"/> Lưu thay đổi
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditProfileModal;