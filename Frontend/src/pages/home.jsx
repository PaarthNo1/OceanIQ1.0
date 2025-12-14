import React, { useEffect, useState } from "react";
import axios_Client from "../utils/axios";
import SplitText from "../components/SplitText.jsx";
import AOS from "aos";
import "aos/dist/aos.css";

import oceanback from "../Assets/Beauty.jpeg";
import mobileBackground from "../Assets/background1.jpg";
import logo from "../Assets/Oceanlogo2.svg";

import Magnet from "../components/Magnet.jsx";
import Argo from "../Assets/argo.png";
import FloatImg from "../Assets/float.png";
import IncoisLogo from "../Assets/incois1.png";
import Footer from "@/component/Footer.jsx";
import Floats1 from "../Assets/floats1.jpg";
import Floats2 from "../Assets/float2.jpeg";
import Divers from "../Assets/divers copy.webp";
import Ship from "../Assets/research-ship copy.jpg";
import { Link, useNavigate } from "react-router";
import useSubscription from "../hooks/useSubscription";
import {
  Globe2,
  Newspaper,
  Rocket,
  MessageCircle,
  Brain,
  BarChart3,
  Users,
  Activity,
  ShieldCheck,
  Database,
  Network,
  Thermometer,
  Waves,
  Sparkles,
} from "lucide-react";

function Home() {
  const [newsItems, setNewsItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState(null);
  const [email, setEmail] = useState("");
  const { subscribe, loading: subLoading } = useSubscription();

  const handleSubscribe = async () => {
    const success = await subscribe(email);
    if (success) setEmail("");
  };

  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      offset: 80,
      easing: "ease-out-cubic",
    });
  }, []);

  const handleAnimationComplete = () => {
    console.log("All letters have animated!");
  };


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


  const solutionCards = [
    {
      icon: <Brain className="w-5 h-5 text-[#006991]" />,
      title: "AI-powered insights",
      text: "LLMs + RAG turn noisy records into anomaly checks, summaries, and quality hints.",
    },
    {
      icon: <BarChart3 className="w-5 h-5 text-[#006991]" />,
      title: "Interactive dashboards",
      text: "Build live views of trajectories, sections, and profiles for your focus region.",
    },
    {
      icon: <Users className="w-5 h-5 text-[#006991]" />,
      title: "Collaborative workspaces",
      text: "Share saved comparisons and annotations with your team or collaborators.",
    },
    {
      icon: <Activity className="w-5 h-5 text-[#006991]" />,
      title: "Alerts & forecasting",
      text: "Set thresholds on parameters and get gentle alerts when patterns shift.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#006991]" />,
      title: "Secure data management",
      text: "Powered by PostgreSQL + ChromaDB for reliability and flexible search.",
    },
    {
      icon: <Network className="w-5 h-5 text-[#006991]" />,
      title: "Global data integration",
      text: "Combine floats with buoys, moorings, and satellite layers in one place.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#F5FBFF] text-[#00314E] overflow-hidden">

      <section className="relative min-h-screen w-full flex flex-col justify-start md:justify-center px-4 md:px-8 lg:px-12 pt-20 md:pt-32 pb-10 mt-0">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-[#E8F4FF] via-[#F5FBFF] to-[#F5FBFF]" />
        </div>
        
        <img className="absolute inset-0 w-full h-full object-fill hidden md:block" src={oceanback} alt="Ocean Background" />
        
        <img className="absolute inset-0 w-full h-full object-cover block md:hidden" src={mobileBackground} alt="Ocean Background Mobile" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/30"></div>

        
        <div className="relative z-10 w-full flex flex-col md:flex-row items-start justify-between px-6 md:px-12 lg:px-20 max-w-7xl mx-auto h-full">

          
          <div className="flex flex-col items-start justify-start w-full md:w-1/2 space-y-8 mt-20 md:mt-0">
            <div>
              <SplitText
                text="DIVE INTO DATA,"
                className="font-bold text-left text-white text-5xl md:text-6xl lg:text-7xl leading-tight block"
                delay={100}
                duration={1}
                ease="power3.out"
                splitType="chars"
                from={{ opacity: 0, y: 40 }}
                to={{ opacity: 1, y: 0 }}
                threshold={0.1}
                rootMargin="-100px"
                textAlign="left"
              />
              <div className="flex flex-wrap gap-3 mt-2">
                <SplitText
                  text="FLOAT WITH"
                  className="font-bold text-left text-white text-5xl md:text-6xl lg:text-7xl leading-tight block"
                  delay={300}
                  duration={1}
                  ease="power3.out"
                  splitType="chars"
                  from={{ opacity: 0, y: 40 }}
                  to={{ opacity: 1, y: 0 }}
                  threshold={0.1}
                  rootMargin="-100px"
                  textAlign="left"
                />
                <SplitText
                  text="OCEANIQ"
                  className="font-bold text-left text-white md:text-[#013D47] text-5xl md:text-6xl lg:text-7xl leading-tight block"
                  delay={300}
                  duration={1}
                  ease="power3.out"
                  splitType="chars"
                  from={{ opacity: 0, y: 40 }}
                  to={{ opacity: 1, y: 0 }}
                  threshold={0.1}
                  rootMargin="-100px"
                  textAlign="left"
                  onLetterAnimationComplete={handleAnimationComplete}
                />
              </div>
            </div>

            <style>{`
            .bubble-button {
              position: relative;
              overflow: hidden;
              background: rgba(0, 126, 141, 0.7);
              backdrop-filter: blur(10px);
              border: 2px solid rgba(255, 255, 255, 0.3);
              box-shadow: 0 8px 20px rgba(0, 126, 141, 0.3);
            }
            
            .bubble-button::before {
              content: '';
              position: absolute;
              top: 50%;
              left: 50%;
              width: 0;
              height: 0;
              border-radius: 50%;
              background: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.1) 70%, transparent 100%);
              transform: translate(-50%, -50%);
              transition: width 0.6s ease-out, height 0.6s ease-out;
            }
            
            .bubble-button:hover::before {
              width: 300px;
              height: 300px;
            }
            
            .bubble-button::after {
              content: '';
              position: absolute;
              width: 20px;
              height: 20px;
              background: rgba(255, 255, 255, 0.4);
              border-radius: 50%;
              top: 20%;
              left: 15%;
              animation: float 3s ease-in-out infinite;
            }
            
            @keyframes float {
              0%, 100% { transform: translateY(0px); opacity: 0.4; }
              50% { transform: translateY(-10px); opacity: 0.8; }
            }
            
            .bubble-button:hover {
              transform: translateY(-3px);
              box-shadow: 0 12px 28px rgba(0, 126, 141, 0.4);
              background: rgba(0, 126, 141, 0.85);
            }
            
            .bubble-button:active {
              transform: translateY(-1px);
            }

            .feature-card {
              transition: all 0.3s ease;
            }
            
            .feature-card:hover {
              transform: translateY(-5px);
              background: rgba(0, 43, 61, 0.8);
            }
          `}</style>
            <Magnet padding={50} disabled={false} magnetStrength={5}>
              <button
                onClick={() => document.getElementById('solutions').scrollIntoView({ behavior: 'smooth' })}
                className="bubble-button px-8 py-3 text-white rounded-full cursor-pointer shadow-md transition-all duration-300 text-xl font-bold relative"
              >
                <span className="relative">Explore Now</span>
              </button>
            </Magnet>
          </div>

          
          <div className="relative w-full md:w-1/2 flex flex-col gap-6 items-center md:items-end justify-start mt-20 md:mt-0">
            
            <div
              data-aos="fade-left"
              data-aos-delay="400"
              className="w-80 bg-teal-900/10 backdrop-blur-xl border border-teal-500/30 rounded-xl p-5 shadow-[0_8px_25px_rgba(0,0,0,0.15)] hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 cursor-default"
            >
              <div className="flex items-start gap-4">
                
                <div className="w-12 h-12 shrink-0 rounded-xl bg-teal-600/20 border border-teal-400/30 flex items-center justify-center">
                  <Thermometer className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">AI-Powered</h3>
                  <p className="text-sm text-teal-100/80 leading-snug">
                    Smart intelligence that understands your ocean queries naturally
                  </p>
                </div>
              </div>
            </div>

            
            <div
              data-aos="fade-left"
              data-aos-delay="500"
              className="w-80 bg-[#013D47]/40 backdrop-blur-xl border border-teal-500/30 rounded-xl p-5 shadow-[0_8px_25px_rgba(0,0,0,0.15)] hover:bg-teal/10 transition-all duration-300 hover:-translate-y-1 cursor-default"
            >
              <div className="flex items-start gap-4">
                
                <div className="w-12 h-12 shrink-0 rounded-xl bg-teal-600/20 border border-teal-400/30 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">Natural Queries</h3>
                  <p className="text-sm text-teal-100/80 leading-snug">
                    Ask questions like you're having a conversation
                  </p>
                </div>
              </div>
            </div>

            
            <div
              data-aos="fade-left"
              data-aos-delay="600"
              className="w-80 bg-teal-900/40 backdrop-blur-xl border border-teal-500/30 rounded-xl p-5 shadow-[0_8px_25px_rgba(0,0,0,0.15)] hover:bg-teal/10 transition-all duration-300 hover:-translate-y-1 cursor-default"
            >
              <div className="flex items-start gap-4">
                
                <div className="w-12 h-12 shrink-0 rounded-xl bg-teal-600/20 border border-teal-400/30 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">Intuitive Design</h3>
                  <p className="text-sm text-teal-100/80 leading-snug">
                    Ocean research made accessible for everyone
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      <section className="relative bg-[#F5FBFF] py-16 px-6 md:px-12 lg:px-20">
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
          <div data-aos="fade-right" className="relative pb-10">
            <div className="rounded-3xl overflow-hidden bg-white shadow-[0_18px_40px_rgba(15,76,117,0.08)] border border-[#E0EDF7] inline-block">
              <img
                src={Divers}
                alt="Divers Research"
                className="h-auto w-auto max-w-full max-h-[250px]"
              />
            </div>

            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex gap-4">
              <div className="rounded-3xl overflow-hidden bg-white shadow-md border border-[#E0EDF7] inline-block">
                
                <img src={Floats1} alt="Floats" className="h-auto w-auto max-w-[250px]" />
              </div>
            </div>
          </div>

          <div className="space-y-6" data-aos="fade-left">
            <div className="inline-flex items-center gap-2 bg-[#E6F1FA] px-4 py-2 rounded-full">
              <span className="w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-sm">
                <img src={logo} alt="OceanIQ" className="w-7 h-7" />
              </span>
              <span className="text-sm font-semibold text-[#00314E]">
                About OceanIQ
              </span>
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-3 text-[#004A64]">
                From data depths <br />
                to everyday intelligence.
              </h1>
              <p className="text-lg text-gray-600 font-normal">
                It&apos;s smart and simple.
              </p>
            </div>

            <p className="text-base text-gray-700 leading-relaxed">
              OceanIQ sits on top of ARGO floats, ships, buoys, and satellite
              feeds, turning raw oceanographic streams into clean, conversational
              analysis. No need to wrestle with NetCDF tooling — just ask, compare,
              and export.
            </p>

            <button className="inline-flex items-center gap-2 bg-[#00A3B4] text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-[#008C9D] shadow-md hover:shadow-lg transition-all">
              Explore ocean data
              <span className="text-lg">→</span>
            </button>
          </div>
        </div>
      </section>

      <section className="relative bg-[#EFF6FF] py-16 px-6 md:px-12 lg:px-20 border-t border-[#E1ECF7]">
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.5fr_1fr] gap-10 items-center">
          <div data-aos="fade-right" className="space-y-4">
            <p className="text-[#00A3B4] tracking-[0.3em] uppercase text-xs">
              What we think
            </p>
            <h2 className="text-4xl md:text-5xl font-bold text-[#004A64] mb-2">
              Ocean data should feel as simple as reading a dashboard.
            </h2>
            <p className="text-base text-gray-700 leading-relaxed">
              OceanIQ reduces friction between scientists and data. Instead of
              jumping across tools, formats, and scripts, you get one clean canvas
              where questions become visuals in seconds.
            </p>
            <p className="text-base text-gray-700 leading-relaxed">
              Whether you&apos;re validating floats, screening suspicious values, or
              sharing stories with stakeholders, OceanIQ keeps the experience calm,
              clear, and consistent — just like your comparison UI.
            </p>
          </div>

          <div
            data-aos="fade-left"
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative max-w-xs w-full">
              <div className="absolute -inset-4 rounded-3xl border border-[#D5E7F7]" />
              <div className="relative bg-white rounded-3xl p-4 shadow-[0_18px_40px_rgba(15,76,117,0.08)] border border-[#E0EDF7]">
                <div className="mb-3 rounded-2xl overflow-hidden border border-[#E0EDF7]">
                  <img
                    src={Ship}
                    alt="Research Ship"
                    className="w-full h-40 object-cover"
                  />
                </div>
                <p className="text-[11px] tracking-[0.28em] uppercase text-[#00A3B4] mb-1">
                  Out of the box
                </p>
                <p className="text-xs text-[#46627D] leading-relaxed">
                  Built for ship decks, labs, and laptops. OceanIQ connects
                  instruments, cruises, and floats into a single, easy-to-explore
                  environment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <div
        className="mt-16 grid grid-cols-3 gap-6 p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl"
        data-aos="fade-up"
        data-aos-delay="200"
      >
        <div className="text-center" data-aos="zoom-in" data-aos-delay="300">
          <div className="text-4xl font-bold text-[#004A64] mb-1.5">10K+</div>
          <div className="text-gray-600 text-base">ARGO Floats Tracked</div>
        </div>
        <div className="text-center border-x border-blue-200" data-aos="zoom-in" data-aos-delay="400">
          <div className="text-4xl font-bold text-[#004A64] mb-1.5">500M+</div>
          <div className="text-gray-600 text-base">Data Points Analyzed</div>
        </div>
        <div className="text-center" data-aos="zoom-in" data-aos-delay="500">
          <div className="text-4xl font-bold text-[#004A64] mb-1.5">24/7</div>
          <div className="text-gray-600 text-base">Real-Time Monitoring</div>
        </div>
      </div>


      
      <section className="relative bg-[#F5FBFF] py-16 px-6 md:px-12 lg:px-20">
        <div className="relative max-w-6xl mx-auto items-center">
          <div className="text-center " data-aos="fade-up">
            <div className="inline-flex items-center gap-2 bg-[#E6F1FA] px-4 py-2 rounded-full mb-4">
              <Globe2 className="w-4 h-4 text-[#006991]" />
              <span className="text-sm font-semibold text-[#00314E]">
                Our partners
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#004A64] mb-2">
              Powered by global ocean excellence
            </h2>
            <p className="text-lg text-gray-600">
              Collaborations that keep your datasets trusted and up to date.
            </p>
          </div>
        </div>
      </section>



      
      <section className="relative bg-[#EFF6FF] py-16 px-6 md:px-12 lg:px-20 border-t border-[#E1ECF7]">
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.5fr_1fr] gap-10 items-center">
          <div data-aos="fade-right" className="space-y-4">

            <div className="inline-block">
              <h3 className="text-3xl font-bold text-[#004A64] mb-2 group-hover:scale-105 transition-transform duration-300">
                ARGO
              </h3>
              <div className="h-0.5 w-20 bg-linear-to-r from-[#004A64] to-[#163F70] rounded-full"></div>
            </div>
            <p className="text-base text-gray-700 leading-relaxed">
              Argo is a global ocean observation program that deploys thousands of autonomous floats across the world's oceans to measure temperature, salinity, and currents up to 2,000 meters deep. Each float surfaces roughly every 10 days to transmit data via satellite in near real time, providing high-quality, freely available information in NetCDF format.
            </p>
            <div className="flex flex-wrap gap-2">
              
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-[#004A64] shadow-sm border border-[#D5E7F7]">
                <span className="w-6 h-6 rounded-full bg-[#065F6B] flex items-center justify-center">
                  <Thermometer className="w-3.5 h-3.5 text-white" />
                </span>
                Temperature Monitoring
              </span>

              
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-[#004A64] shadow-sm border border-[#D5E7F7]">
                <span className="w-6 h-6 rounded-full bg-[#065F6B] flex items-center justify-center">
                  <Activity className="w-3.5 h-3.5 text-white" />
                </span>
                Salinity Tracking
              </span>

              
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-[#004A64] shadow-sm border border-[#D5E7F7]">
                <span className="w-6 h-6 rounded-full bg-[#065F6B] flex items-center justify-center">
                  <Waves className="w-3.5 h-3.5 text-white" />
                </span>
                Ocean Currents
              </span>
            </div>

          </div>

          <div
            data-aos="fade-left"
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative bg-white w-55 h-55 rounded-full p-4 shadow-[0_18px_40px_rgba(15,76,117,0.08)] border border-[#E0EDF7] flex items-center justify-center">
              <div className="rounded-full overflow-hidden">
                <img
                  src={Argo}
                  alt="ARGO Logo"
                  className="w-full h-55 object-contain"
                />
              </div>

            </div>
          </div>
        </div>
      </section>



      
      <section className="relative bg-[#F5FBFF] py-16 px-6 md:px-12 lg:px-20 border-t border-[#F5FBFF]">
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[.5fr_1fr] gap-10 items-center">

          <div
            data-aos="fade-right"
            className="relative flex justify-center lg:justify-start"
          >
            <div className="relative max-w-60 w-60">
              <div className="absolute -inset-4 rounded-3xl border border-[#D5E7F7]" />
              <div className="relative bg-white rounded-3xl p-4 shadow-[0_18px_40px_rgba(15,76,117,0.08)] border border-[#E0EDF7]">
                <div className=" rounded-2xl overflow-hidden border border-[#E0EDF7]">
                  <img
                    src={FloatImg}
                    alt="Float"
                    className="w-full h-40 object-cover"
                  />
                </div>
              </div>
            </div>

          </div>

          <div data-aos="fade-left" className="space-y-4">

            <div className="inline-block">
              <h3 className="text-3xl font-bold text-[#004A64] mb-2 group-hover:scale-105 transition-transform duration-300">
                FLOATS
              </h3>
              <div className="h-0.5 w-20 bg-linear-to-r from-[#004A64] to-[#163F70] rounded-full"></div>
            </div>
            <p className="text-base text-gray-700 leading-relaxed">
              Floats are autonomous, battery-powered instruments that drift with ocean currents to collect vital data on temperature, salinity, and pressure. They dive to depths of up to 2,000 meters and resurface approximately every 10 days to transmit their observations via satellite to global data centers.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-[#004A64] mb-0.5">2000m</div>
                <div className="text-xs text-gray-600">Diving Depth</div>
              </div>
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-[#004A64] mb-0.5">10 Days</div>
                <div className="text-xs text-gray-600">Surface Cycle</div>
              </div>
            </div>
          </div>

        </div>
      </section>


      
      <section className="relative bg-[#EFF6FF] py-16 px-6 md:px-12 lg:px-20 border-t border-[#E1ECF7]">
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.5fr_1fr] gap-10 items-center">
          <div data-aos="fade-right" className="space-y-4">


            <div className="inline-block">
              <h3 className="text-3xl font-bold text-[#004A64] mb-2 group-hover:scale-105 transition-transform duration-300">
                INCOIS
              </h3>
              <p className="text-base text-gray-600 font-medium">
                Indian National Centre for Ocean Information Services
              </p>
              <div className="h-0.5 w-20 bg-linear-to-r from-[#004A64] to-[#163F70] rounded-full mt-2"></div>
            </div>
            <p className="text-base text-gray-700 leading-relaxed">
              INCOIS is an autonomous organization under the Ministry of Earth Sciences, Government of India. It collects, processes, and shares oceanographic data from Argo floats, buoys, and satellites to support marine safety, fisheries, and climate studies.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#004A64] rounded-full"></div>
                <span className="text-gray-700 text-xs">Ocean forecasting systems development</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#004A64] rounded-full"></div>
                <span className="text-gray-700 text-xs">Global observation programs representation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#004A64] rounded-full"></div>
                <span className="text-gray-700 text-xs">Marine resource management</span>
              </div>
            </div>
          </div>

          <div
            data-aos="fade-left"
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative bg-white w-55 h-55 rounded-full p-4 shadow-[0_18px_40px_rgba(15,76,117,0.08)] border border-[#E0EDF7] flex items-center justify-center">
              <div className="rounded-full overflow-hidden">
                <img
                  src={IncoisLogo}
                  alt="Incois Logo"
                  className="w-full h-55 object-contain"
                />
              </div>

            </div>
          </div>
        </div>
      </section>

      
      <section className="relative bg-[#F5FBFF] py-16 px-6 md:px-12 lg:px-20">
        <div className="text-center " data-aos="fade-up">
          <div className="inline-flex items-center gap-2 bg-[#E6F1FA] px-4 py-2 rounded-full mb-4">
            <Newspaper className="w-4 h-4 text-[#006991]" />
            <span className="text-sm font-semibold text-[#00314E]">
              News & announcements
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#004A64] mb-3">
            Stay in sync with OceanIQ updates
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Product launches, feature rollouts, and impact stories from the global
            ocean community.
          </p>
        </div>
      </section>


      
      <section className="relative bg-[#EFF6FF] py-16 px-6 md:px-12 lg:px-20 border-t border-[#E1ECF7]">
        {featured && (
          <div
            className="max-w-6xl mx-auto mb-10 bg-[#ffffff] rounded-3xl shadow-[0_18px_40px_rgba(15,76,117,0.08)] border  overflow-hidden"
            data-aos="fade-up"
            data-aos-delay="80"
          >
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative h-[260px] md:h-[300px] overflow-hidden">
                <img
                  src={featured.image || news}
                  alt={featured.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-[#00314E] text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-md">
                  Featured story
                </div>
              </div>

              <div className="p-8 flex flex-col justify-center">
                <span className="inline-block px-3 py-1 bg-[#EFF6FF] text-[#00314E] rounded-full text-[11px] font-semibold mb-3 w-fit uppercase tracking-wide">
                  {featured.category || "News"}
                </span>

                <h2 className="text-2xl font-bold text-[#004A64] mb-3">
                  {featured.title}
                </h2>

                <p className="text-base text-gray-700 leading-relaxed mb-4 line-clamp-3">
                  {featured.excerpt}
                </p>

                <Link to={`/news/${featured._id}`}>
                  <button className="inline-flex items-center gap-2 text-[#007C8C] font-semibold text-sm hover:text-[#005A63]">
                    Read full story
                    <span className="text-lg">→</span>
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {newsItems.slice(1, 4).map((item, i) => (
            <div
              key={item._id}
              className="bg-[#ffffff] rounded-2xl shadow-[0_14px_30px_rgba(15,76,117,0.06)] border border-[#EFF6FF] overflow-hidden hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,76,117,0.08)] transition-all"
              data-aos="fade-up"
              data-aos-delay={100 + i * 60}
            >
              <div className="relative h-[170px] overflow-hidden">
                <img
                  src={item.image || news}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.35)] to-transparent opacity-0 hover:opacity-100 transition-opacity" />
              </div>

              <div className="p-5">
                <span className="inline-block px-2.5 py-1 bg-[#EFF6FF] text-[#007C8C] rounded-full text-[11px] font-semibold mb-2 uppercase tracking-wide">
                  {item.category || "Update"}
                </span>

                <h3 className="text-xl font-bold text-[#004A64] mb-2 line-clamp-2">
                  {item.title}
                </h3>

                <p className="text-sm text-gray-600 leading-relaxed mb-3 line-clamp-3">
                  {item.excerpt}
                </p>

                <Link to={`/news/${item._id}`}>
                  <button className="text-[#007C8C] font-semibold text-xs flex items-center gap-2 hover:gap-3 transition-all">
                    Learn more
                    <span className="text-base">→</span>
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div
          className="max-w-4xl mx-auto text-center mt-12"
          data-aos="zoom-in"
          data-aos-delay="160"
        >
          <div className="bg-[#065F6B] rounded-3xl p-8 shadow-[0_18px_40px_rgba(0,58,99,0.5)] text-white">
            <h3 className="text-2xl font-semibold mb-3">
              Want OceanIQ updates in your inbox?
            </h3>
            <p className="text-sm md:text-base text-[#E0F4FF] mb-5 max-w-2xl mx-auto">
              Subscribe for feature releases, templates, and best practices for
              comparing ocean datasets.
            </p>

            <div className="flex gap-3 justify-center items-center flex-wrap">
              <Link to="/news&update">
                <button className="px-6 py-2.5 bg-white text-[#004A64] rounded-full font-semibold text-sm hover:bg-[#E6F1FA] transition-all shadow-md">
                  View all news
                </button>
              </Link>

              <div className="flex items-center gap-2 bg-white/10 p-1 rounded-full border border-white/30 backdrop-blur-sm">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="bg-transparent border-none focus:ring-0 text-white placeholder-white/70 text-sm px-4 w-48 focus:outline-none"
                />
                <button
                  onClick={handleSubscribe}
                  disabled={subLoading}
                  className="px-4 py-1.5 bg-white text-[#004A64] rounded-full font-semibold text-xs hover:bg-[#E6F1FA] transition-all disabled:opacity-70"
                >
                  {subLoading ? '...' : 'Subscribe'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>



      
      <section className="relative bg-[#F5FBFF] py-16 px-6 md:px-12 lg:px-20">
        <div className="text-center " data-aos="fade-up">
          <div className="inline-flex items-center gap-2 bg-[#E6F1FA] px-4 py-2 rounded-full mb-4">
            <Rocket className="w-4 h-4 text-[#006991]" />
            <span className="text-sm font-semibold text-[#065F6B]">
              Our solutions
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#004A64] mb-3 leading-tight">
            Smart ocean intelligence services
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Tools designed to feel like your comparison UI — clean, focused, and
            decision-ready.
          </p>
        </div>

      </section>




      

      <section id="solutions" className="relative bg-[#EFF6FF] py-16 px-6 md:px-12 lg:px-20 border-t border-[#E1ECF7]">

        <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
          <div
            className="lg:row-span-2 bg-gradient-to-br from-[#C7E2FF] via-[#B4D9FF] to-[#A1D1FF] rounded-3xl shadow-[0_18px_40px_rgba(15,76,117,0.12)] overflow-hidden"
            data-aos="fade-up"
            data-aos-delay="80"
          >
            <div className="p-6 h-full flex flex-col">
              <div className="w-12 h-12 bg-white/40 rounded-2xl flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5 text-[#00314E]" />
              </div>

              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-3 text-[#004A64]">
                  Conversational ocean data access
                </h2>
                <p className="text-base text-gray-700 leading-relaxed mb-4">
                  Query ARGO floats like you talk: &quot;Compare surface
                  temperatures in the Arabian Sea and Bay of Bengal for the last 30
                  days&quot; — and get charts, summaries, and exportable views
                  instantly.
                </p>
                <ul className="space-y-2 text-sm text-[#26445F] mb-4">
                  <li>• Natural-language queries</li>
                  <li>• Instant comparison views</li>
                  <li>• Context-aware follow-up questions</li>
                </ul>

                <button className="inline-flex items-center gap-2 text-[#00314E] font-semibold text-sm hover:gap-3 transition-all">
                  Learn more
                  <span className="text-xl">→</span>
                </button>
              </div>

              <div className="mt-4 -mx-6 -mb-6">
                <img
                  src={Floats2}
                  alt="Float"
                  className="w-full h-[180px] object-cover"
                />
              </div>
            </div>
          </div>

          {solutionCards.map((card, i) => (
            <div
              key={card.title}
              className="bg-[#ffffff] rounded-3xl shadow-[0_14px_30px_rgba(15,76,117,0.06)] border border-[#fdfdfd] p-6 flex flex-col justify-between hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,76,117,0.08)] transition-all"
              data-aos="fade-up"
              data-aos-delay={120 + i * 40}
            >
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#E6F1FA] flex items-center justify-center mb-4">
                  {card.icon}
                </div>
                <h3 className="text-xl font-bold text-[#004A64] mb-2">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {card.text}
                </p>
              </div>
              <button className="mt-4 inline-flex items-center gap-2 text-[#007C8C] font-semibold text-xs hover:gap-3 transition-all">
                Learn more
                <span className="text-base">→</span>
              </button>
            </div>
          ))}
        </div>

        <div
          className="max-w-5xl mx-auto mt-12 text-center"
          data-aos="zoom-in"
          data-aos-delay="200"
        >
          <div className="bg-[#065F6B] rounded-3xl p-8 shadow-[0_18px_40px_rgba(0,58,99,0.55)] text-white">
            <h3 className="text-2xl font-semibold mb-3">
              Ready to make your ocean data feel this clear?
            </h3>
            <p className="text-sm md:text-base text-[#E0F4FF] mb-5 max-w-2xl mx-auto">
              Bring your ARGO datasets into OceanIQ and start comparing regions,
              depths, and timelines side-by-side.
            </p>
            <button className="px-8 py-3 bg-white text-[#065F6B] rounded-full font-semibold text-sm hover:bg-[#E6F1FA] shadow-md hover:shadow-lg transition-all">
              Get started today
            </button>
          </div>
        </div>
      </section>

      <footer>
        <Footer />
      </footer>
    </div >
  );
}

export default Home;
