import React, { useState } from 'react';
import useSubscription from '../hooks/useSubscription';
import OceanLogo from "../Assets/Oceanlogo2.svg";
import { Youtube, Linkedin, Twitter, Instagram, Github, Mail, MapPin, Phone, ArrowRight, Waves } from 'lucide-react';

export default function Footer() {
  const footerLinks = {
    product: [
      { name: 'About', href: '#' },
      { name: 'Features', href: '#' },
      { name: 'Data Access', href: '#' },
      { name: 'Dashboard', href: '#' },
    ],
    resources: [
      { name: 'API Documentation', href: '#' },
      { name: 'Data Sources', href: '#' },
      { name: 'Technical Architecture', href: '#' },
      { name: 'Whitepaper', href: '#' },
    ],
    legal: [
      { name: 'Terms & Conditions', href: '#' },
      { name: 'Privacy Policy', href: '#' },
      { name: 'Data Usage Policy', href: '#' },
      { name: 'Disclaimer', href: '#' },
    ],
  };

  const socialLinks = [
    { icon: Youtube, href: '#', label: 'YouTube', color: 'hover:bg-red-500' },
    { icon: Linkedin, href: '#', label: 'LinkedIn', color: 'hover:bg-blue-600' },
    { icon: Twitter, href: '#', label: 'Twitter', color: 'hover:bg-sky-500' },
    { icon: Instagram, href: '#', label: 'Instagram', color: 'hover:bg-pink-500' },
    { icon: Github, href: '#', label: 'GitHub', color: 'hover:bg-gray-800' },
  ];

  const [email, setEmail] = useState('');
  const { subscribe, loading } = useSubscription();

  const handleSubscribe = async () => {
    const success = await subscribe(email);
    if (success) setEmail('');
  };

  return (
    <footer
      className="w-full mt-0 text-white relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1e5a6d 0%, #257487 50%, #2c8ba0 100%)',
      }}
    >
      <style>{`
        footer {
          border-top-left-radius: 20px;
          border-top-right-radius: 20px;
        }
        @media (min-width: 640px) {
          footer {
            border-top-left-radius: 40px;
            border-top-right-radius: 40px;
          }
        }
        @media (min-width: 1024px) {
          footer {
            border-top-left-radius: 80px;
            border-top-right-radius: 80px;
          }
        }
      `}</style>

      <div className="absolute top-0 left-0 right-0 h-12 sm:h-16 lg:h-20 overflow-hidden opacity-10">
        <svg viewBox="0 0 1200 120" className="w-full h-full">
          <path
            fill="white"
            d="M0,60 C150,90 350,0 600,60 C850,120 1050,30 1200,60 L1200,0 L0,0 Z"
          />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 relative z-10">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 mb-6 sm:mb-8">

          <div className="lg:col-span-4 sm:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src={OceanLogo} alt="OceanIQ Logo" className="w-10 h-10 sm:w-12 sm:h-12" />
              <div>
                <h3 className="text-lg sm:text-xl font-bold">OceanIQ</h3>
                <p className="text-xs text-blue-200">Smart Ocean Intelligence</p>
              </div>
            </div>

            <p className="text-blue-100 leading-relaxed mb-4 text-sm">
              Transforming ocean data into actionable insights through AI-powered
              analytics and conversational intelligence.
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-blue-100">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="break-all">contact@oceaniq.ai</span>
              </div>
              <div className="flex items-center gap-2 text-blue-100">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>+91 XXX XXX XXXX</span>
              </div>
              <div className="flex items-center gap-2 text-blue-100">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span>Hyderabad, India</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-base font-bold mb-4 flex items-center gap-2">
              <Waves className="w-4 h-4" />
              Product
            </h4>
            <ul className="space-y-2">
              {footerLinks.product.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-blue-100 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-2 group text-sm"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-base font-bold mb-4">Resources</h4>
            <ul className="space-y-2">
              {footerLinks.resources.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-blue-100 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-2 group text-sm"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-base font-bold mb-4">Legal</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-blue-100 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-2 group text-sm"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 sm:col-span-2">
            <h4 className="text-base font-bold mb-4">Stay Updated</h4>
            <p className="text-blue-100 text-xs mb-3">
              Subscribe for latest ocean insights.
            </p>
            <div className="flex flex-col gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-blue-200 focus:outline-none focus:border-white/40 transition text-sm"
              />
              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="w-full px-3 py-2 bg-white text-[#257487] rounded-lg font-semibold hover:bg-blue-50 transition-all duration-300 hover:scale-105 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Subscribing...' : 'Subscribe'}
              </button>
            </div>
          </div>

        </div>

        <div className="w-full border-t border-white/20 my-4 sm:my-6"></div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 sm:gap-6">

          <div className="flex flex-wrap justify-center gap-3">
            {socialLinks.map((social, index) => {
              const Icon = social.icon;
              return (
                <a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className={`w-9 h-9 rounded-full bg-white/10 flex items-center justify-center ${social.color} hover:text-white transition-all duration-300 hover:scale-110 hover:-translate-y-1 backdrop-blur-sm border border-white/20`}
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 text-xs text-blue-100">
            <a href="#" className="hover:text-white transition">Accessibility</a>
            <a href="#" className="hover:text-white transition">Transparency Log</a>
            <a href="#" className="hover:text-white transition">Consent Preferences</a>
            <a href="#" className="hover:text-white transition">Contact</a>
          </div>
        </div>

        <div className="w-full border-t border-white/20 my-4 sm:my-6"></div>

        <div className="text-center text-xs text-blue-100">
          <p className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-0">
            <span>© 2025 OceanIQ. All rights reserved.</span>
            <span className="hidden sm:inline mx-2">|</span>
            <span className="font-semibold text-white">
              Powered by Team Paarth (Smart India Hackathon 2025)
            </span>
          </p>
          <p className="mt-2 text-xs">
            Making ocean data accessible to everyone through AI innovation
          </p>
        </div>

      </div>

      <div className="absolute bottom-10 left-10 w-24 h-24 sm:w-32 sm:h-32 bg-white/5 rounded-full blur-2xl"></div>
      <div className="absolute top-20 right-10 sm:right-20 w-32 h-32 sm:w-40 sm:h-40 bg-white/5 rounded-full blur-3xl"></div>
    </footer>
  );
}