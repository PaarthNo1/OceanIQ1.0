import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router";
import axios_Client from "../utils/axios";
import logo from "../Assets/Oceanlogo2.svg";
import { Calendar } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { ChevronDown, UserCircle, Lock, Key, Trash2, LogOut, User } from "lucide-react";
import WaveLoader from "../component/WaveLoader";
import CustomToast from "../component/CustomToast";
import useSubscription from "../hooks/useSubscription";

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

export default function NewsAndUpdatePage() {
  const navigate = useNavigate();
  const [newsItems, setNewsItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState(null);
  const [openMenu, setOpenMenu] = useState(false);
  const [toast, setToast] = useState(null);
  const { is_authenticated, error, user } = useSelector((state) => state.auth);

  
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [sortBy, setSortBy] = useState("Newest");
  const [selectedTag, setSelectedTag] = useState("");
  const [dateFilter, setDateFilter] = useState("");



  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await axios_Client.get('/news/getNews');
        const data = response.data;
        setNewsItems(data);
        if (data.length > 0) {
          setFeatured(data[0]);
        }
      } catch (error) {
        console.error("Error fetching news:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  const tagOptions = useMemo(() => {
    const s = new Set();
    newsItems.forEach((n) => n.tags?.forEach((t) => s.add(t)));
    return Array.from(s);
  }, [newsItems]);

  const typeOptions = useMemo(() => {
    const s = new Set();
    newsItems.forEach((n) => s.add(n.category));
    return Array.from(s);
  }, [newsItems]);

  const [subEmail, setSubEmail] = useState("");
  const { subscribe: apiSubscribe, loading: subLoading } = useSubscription();

  const subscribe = async () => {
    const success = await apiSubscribe(subEmail);
    if (success) setSubEmail("");
  };

  const filteredNews = useMemo(() => {
    let list = newsItems.slice();

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((n) =>
        [n.title, n.excerpt, n.publisher, (n.tags || []).join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }

    if (typeFilter && typeFilter !== "All types") {
      list = list.filter((n) => n.category === typeFilter);
    }

    if (selectedTag) {
      list = list.filter((n) => (n.tags || []).includes(selectedTag));
    }

    if (dateFilter) {
      list = list.filter((n) => {
        const newsDate = new Date(n.createdAt).toISOString().split('T')[0];
        return newsDate === dateFilter;
      });
    }

    if (sortBy === "Newest") {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "Oldest") {
      list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    return list;
  }, [newsItems, searchQuery, typeFilter, selectedTag, sortBy, dateFilter]);

  const niceTime = (iso) => {
    if (!iso) return "";
    const diff = Date.now() - new Date(iso).getTime();
    const hrs = Math.round(diff / (1000 * 60 * 60));
    if (hrs < 1) return "just now";
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
    const days = Math.round(hrs / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  const handleReadClick = (id) => {
    if (is_authenticated) {
      navigate(`/news/${id}`);
    } else {
      setToast({ message: "Please sign in to read the full article.", showSignIn: true });
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 gap-4">

      <WaveLoader />;

    </div>;
  }


  return (
    <div
      className="min-h-screen"
      style={{
        background: palette.c5,
        color: palette.c1,
        ["--ocean-c1"]: palette.c1,
        ["--ocean-c2"]: palette.c2,
        ["--ocean-c3"]: palette.c3,
        ["--ocean-c4"]: palette.c4,
      }}
    >
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-5">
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
              <div className="text-xs text-slate-500">News, research highlights and product updates</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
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
                  <User className="w-3 h-3 text-[#04293A] sm:w-4 sm:h-4 group-hover:rotate-12 transition-transform" />
                  <span className="text-[#04293A]">Sign In</span>
                </button>
              </Link>


            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            {featured && (
              <div className="relative rounded-xl overflow-hidden shadow-lg">
                <img src={featured.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"} alt={featured.title} className="w-full h-[420px] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute left-6 bottom-6 right-6">
                  <div className="bg-white/90 backdrop-blur-sm rounded-lg p-5 shadow-md">
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ background: palette.c2 }}
                          >
                            <img src={logo} alt="OQ" className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-700">{featured.publisher}</div>
                            <div className="text-xs text-slate-400">{niceTime(featured.createdAt)}</div>
                          </div>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--ocean-c1)" }}>
                          {featured.title}
                        </h2>
                        <p className="text-sm text-slate-600 max-w-[80%]">{featured.excerpt}</p>

                        <div className="mt-4 flex items-center gap-3 text-xs">
                          <span className="px-2 py-1 rounded-full text-xs font-medium" style={{ background: "var(--ocean-c4)", color: "var(--ocean-c2)" }}>
                            {featured.category}
                          </span>
                          <span className="text-slate-400">{featured.readTime}</span>
                        </div>
                      </div>

                      <div className="hidden md:flex md:flex-col md:items-end md:gap-2">
                        <button
                          onClick={() => handleReadClick(featured._id)}
                          className="inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium shadow"
                          style={{ background: palette.c2, color: "white" }}
                        >
                          Read Article
                        </button>
                        <button
                          className="text-xs text-slate-500 hover:underline"
                          onClick={() => alert("Share")}
                        >
                          Share
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <div className="relative">
                  <svg className="absolute left-3 top-3 w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none">
                    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search news, datasets, tags..."
                    className="w-full border rounded-lg px-10 py-3 text-sm bg-white shadow-sm focus:outline-none focus:ring-2"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="pl-10 pr-3 py-2 border rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-600"
                  />
                </div>

                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="border rounded-lg px-3 py-2 bg-white text-sm">
                  <option>All types</option>
                  <option>Announcement</option>
                  <option>Platform</option>
                  <option>Research</option>
                  <option>Deployment</option>
                  <option>Event</option>
                </select>

                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="border rounded-lg px-3 py-2 bg-white text-sm">
                  <option>Newest</option>
                  <option>Oldest</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex gap-2 flex-wrap">
              <button onClick={() => setSelectedTag("")} className={`text-xs px-3 py-1 rounded ${selectedTag === "" ? "bg-slate-200" : "bg-white"}`}>All tags</button>
              {tagOptions.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTag(t)}
                  className={`text-xs px-3 py-1 rounded ${selectedTag === t ? "bg-slate-200" : "bg-white"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h4 className="font-semibold text-sm mb-3" style={{ color: "var(--ocean-c1)" }}>Trending</h4>
                <ul className="space-y-3">
                  {filteredNews.slice(0, 4).map((t) => (
                    <li key={t._id} className="flex items-start gap-3">
                      <img src={t.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"} alt={t.title} className="w-12 h-12 object-cover rounded-md" />
                      <div>
                        <div className="text-sm font-medium leading-snug" style={{ color: "var(--ocean-c1)" }}>{t.title}</div>
                        <div className="text-xs text-slate-400">{niceTime(t.createdAt)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h4 className="font-semibold text-sm mb-2" style={{ color: "var(--ocean-c1)" }}>Subscribe</h4>
                <p className="text-xs text-slate-500 mb-3">Get monthly ocean insights & updates delivered to your inbox.</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input className="flex-1 border rounded-md px-3 py-2 text-sm w-full" placeholder="your email" />
                  <button className="px-4 py-2 rounded-md text-white w-full sm:w-auto" style={{ background: palette.c2 }}>Subscribe</button>
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold" style={{ color: "var(--ocean-c1)" }}>Latest</h3>
            <div className="text-sm text-slate-500">Showing {filteredNews.length} articles</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((n) => (
              <article
                key={n._id}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 relative"
              >
                <img src={n.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"} alt={n.title} className="w-full h-44 object-cover" />
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 text-xs rounded-full" style={{ background: palette.c4, color: palette.c2 }}>{n.category}</span>
                    <div className="text-xs text-slate-400 ml-auto">{formatDate(n.createdAt)}</div>
                  </div>

                  <h4 className="font-semibold text-lg mb-2" style={{ color: "var(--ocean-c1)" }}>{n.title}</h4>
                  <p className="text-sm text-slate-600 mb-4 line-clamp-3">{n.excerpt}</p>

                  <div className="flex items-center gap-3">
                    <button onClick={() => handleReadClick(n._id)} className="text-sm font-medium" style={{ color: palette.c2 }}>Read</button>

                    <div className="flex items-center gap-2 ml-auto">
                      {n.tags?.slice(0, 2).map((t, i) => (
                        <span key={i} className="text-xs px-2 py-1 rounded-full text-slate-700" style={{ background: palette.c4 }}>{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="mt-16 py-8 border-t bg-white">
        <div className="max-w-7xl mx-auto px-6 text-sm text-slate-500 flex items-center justify-between">
          <div>© {new Date().getFullYear()} OceanIQ • All rights reserved</div>
          <div className="flex items-center gap-4">
            <a className="text-slate-500 hover:text-slate-700">Privacy</a>
            <a className="text-slate-500 hover:text-slate-700">Terms</a>
            <a className="text-slate-500 hover:text-slate-700">Contact</a>
          </div>
        </div>
      </footer>


      {toast && (
        <CustomToast
          message={toast.message}
          showSignIn={toast.showSignIn}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
