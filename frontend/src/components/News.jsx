import React, { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, Calendar, Loader } from 'lucide-react';

const News = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                // Sử dụng API miễn phí từ CryptoCompare (không cần key giới hạn thấp)
                const res = await fetch('https://min-api.cryptocompare.com/data/v2/news/?lang=EN');
                const data = await res.json();
                
                if (data.Data) {
                    setNews(data.Data);
                }
            } catch (error) {
                console.error("Lỗi tải tin tức:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNews();
    }, []);

    // Hàm format thời gian (Unix timestamp -> Ngày tháng)
    const formatDate = (timestamp) => {
        return new Date(timestamp * 1000).toLocaleDateString('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="flex-1 bg-[#09090b] text-white overflow-y-auto p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-yellow-500/10 p-3 rounded-xl border border-yellow-500/20">
                        <Newspaper className="w-8 h-8 text-yellow-500" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">Tin tức thị trường</h1>
                        <p className="text-zinc-400">Cập nhật những diễn biến mới nhất về Crypto 24/7</p>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
                        <Loader className="w-8 h-8 animate-spin mb-2 text-yellow-500" />
                        <span>Đang tải tin tức...</span>
                    </div>
                )}

                {/* News Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {!loading && news.map((item) => (
                        <div 
                            key={item.id} 
                            className="bg-[#1e2329] border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-600 hover:shadow-xl transition-all group flex flex-col"
                        >
                            {/* Image */}
                            <div className="h-48 overflow-hidden relative">
                                <img 
                                    src={item.imageurl} 
                                    alt={item.title} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    onError={(e) => {e.target.src='https://via.placeholder.com/400x200?text=Crypto+News'}}
                                />
                                <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-white">
                                    {item.source_info.name}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex items-center gap-2 text-xs text-zinc-500 mb-3">
                                    <Calendar className="w-3 h-3" />
                                    {formatDate(item.published_on)}
                                </div>
                                
                                <h3 className="text-lg font-bold mb-3 line-clamp-2 group-hover:text-yellow-500 transition-colors">
                                    {item.title}
                                </h3>
                                
                                <p className="text-sm text-zinc-400 line-clamp-3 mb-4 flex-1">
                                    {item.body}
                                </p>

                                <a 
                                    href={item.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-bold text-white transition-colors"
                                >
                                    Đọc chi tiết <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default News;