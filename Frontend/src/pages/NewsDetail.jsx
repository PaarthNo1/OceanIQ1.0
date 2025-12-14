import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import axios_Client from "../utils/axios";
import logo from "../Assets/Oceanlogo2.svg";
import WaveLoader from "../component/WaveLoader";

const palette = {
    c1: "#04293A",
    c2: "#027B9A", 
    c3: "#6FC1D9", 
    c4: "#E6F7FA",
    c5: "#F8FAFB",
    accentGradient: "linear-gradient(135deg,#027B9A 0%,#6FC1D9 100%)",
};

function formatDate(iso) {
    try {
        return new Date(iso).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    } catch {
        return iso;
    }
}

export default function NewsDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [news, setNews] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [newsRes, recRes] = await Promise.all([
                    axios_Client.get(`/news/getNews/${id}`),
                    axios_Client.get(`/news/recommend/${id}`)
                ]);
                setNews(newsRes.data);
                setRecommendations(recRes.data);
            } catch (error) {
                console.error("Error fetching news details:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchData();
            window.scrollTo(0, 0);
        }
    }, [id]);

    if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 gap-4">
    
    <WaveLoader />;

    </div>;
  }

    if (!news) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-slate-500 gap-4">
                <p>News article not found.</p>
                <button
                    onClick={() => navigate('/news&update')}
                    className="px-4 py-2 rounded-md bg-cyan-600 text-white hover:bg-cyan-700 transition-colors"
                >
                    Back to News
                </button>
            </div>
        );
    }

    return (
        <div
            className="min-h-screen pb-16"
            style={{
                background: palette.c5,
                color: palette.c1,
                ["--ocean-c1"]: palette.c1,
                ["--ocean-c2"]: palette.c2,
                ["--ocean-c3"]: palette.c3,
                ["--ocean-c4"]: palette.c4,
            }}
        >
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-5 cursor-pointer" onClick={() => navigate('/news&update')}>
                        <div
                            className="flex items-center justify-center w-10 h-10 rounded-md"
                            style={{ background: palette.accentGradient }}
                        >
                            <img src={logo} alt="OQ" className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="text-lg font-semibold" style={{ color: "var(--ocean-c1)" }}>
                                OceanIQ Bulletin
                            </div>
                            <div className="text-xs text-slate-500">Back to News</div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-8">
                <article className="bg-white rounded-2xl shadow-sm overflow-hidden mb-12">
                    <div className="relative h-[400px] w-full">
                        <img
                            src={news.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"}
                            alt={news.title}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/80 backdrop-blur-sm text-white">
                                    {news.category}
                                </span>
                                <span className="text-sm opacity-90">{news.readTime}</span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
                                {news.title}
                            </h1>
                            <div className="flex items-center gap-3 text-sm opacity-90">
                                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <img src={logo} alt="OQ" className="w-6 h-6" />
                                </div>
                                <span>{news.publisher}</span>
                                <span>•</span>
                                <span>{formatDate(news.createdAt)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 md:p-12">
                        <p className="text-xl text-slate-600 mb-8 font-medium leading-relaxed border-l-4 border-cyan-500 pl-4">
                            {news.excerpt}
                        </p>

                        <div className="prose prose-lg max-w-none text-slate-700">
                            {news.content ? (
                                <div className="whitespace-pre-line leading-relaxed">
                                    {news.content}
                                </div>
                            ) : (
                                <p className="italic text-slate-500">No additional content available.</p>
                            )}
                        </div>

                        {news.tags && news.tags.length > 0 && (
                            <div className="mt-10 pt-6 border-t flex flex-wrap gap-2">
                                {news.tags.map((tag, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 rounded-full text-sm bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-default"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </article>

                {recommendations.length > 0 && (
                    <section>
                        <h3 className="text-2xl font-bold mb-6 flex items-center gap-2" style={{ color: "var(--ocean-c1)" }}>
                            <span className="w-1 h-8 rounded-full bg-cyan-500 block"></span>
                            More Like This
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {recommendations.map((rec) => (
                                <div
                                    key={rec._id}
                                    onClick={() => navigate(`/news/${rec._id}`)}
                                    className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
                                >
                                    <div className="h-40 overflow-hidden">
                                        <img
                                            src={rec.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"}
                                            alt={rec.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <div className="text-xs text-cyan-600 font-medium mb-2">{rec.category}</div>
                                        <h4 className="font-semibold text-slate-800 mb-2 line-clamp-2 group-hover:text-cyan-700 transition-colors">
                                            {rec.title}
                                        </h4>
                                        <div className="text-xs text-slate-400">
                                            {formatDate(rec.createdAt)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
