/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { 
  Zap, 
  Users, 
  ChevronDown, 
  Activity,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Globe,
  Eye,
  Cpu,
  Heart,
  Database,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utilities ---

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    whileHover={{ y: -5, scale: 1.02 }}
    className={cn(
      "relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all duration-300 hover:bg-white/10 hover:shadow-2xl hover:shadow-emerald-500/10",
      className
    )}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-blue-500/5 pointer-events-none" />
    {children}
  </motion.div>
);

interface FloatingElementProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  yOffset?: number;
}

const FloatingElement: React.FC<FloatingElementProps> = ({ children, className, delay = 0, duration = 4, yOffset = 20 }) => (
  <motion.div
    animate={{ 
      y: [0, -yOffset, 0],
      rotate: [0, 2, -2, 0]
    }}
    transition={{ 
      duration, 
      repeat: Infinity, 
      ease: "easeInOut",
      delay 
    }}
    className={className}
  >
    {children}
  </motion.div>
);

interface DataNodeProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  delay?: number;
}

const DataNode: React.FC<DataNodeProps> = ({ icon: Icon, label, active, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    whileInView={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.5 }}
    className="flex flex-col items-center gap-4"
  >
    <div className={cn(
      "relative flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-500",
      active 
        ? "border-emerald-500 bg-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]" 
        : "border-white/10 bg-white/5 text-zinc-500"
    )}>
      <Icon size={24} />
      {active && (
        <motion.div
          layoutId="glow"
          className="absolute inset-0 rounded-2xl bg-emerald-500/20 blur-xl"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </div>
    <span className={cn("text-[10px] font-mono uppercase tracking-widest", active ? "text-emerald-400" : "text-zinc-500")}>
      {label}
    </span>
  </motion.div>
);

interface ChartDataPoint {
  name: string;
  value: number;
}

interface MetricsChartProps {
  data: ChartDataPoint[];
  color: string;
}

const MetricsChart: React.FC<MetricsChartProps> = ({ data, color }) => (
  <div className="h-[300px] w-full">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`color${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
        <XAxis 
          dataKey="name" 
          stroke="#ffffff40" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
        />
        <YAxis 
          stroke="#ffffff40" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: '#1a1a1a', 
            border: '1px solid #ffffff10',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)'
          }}
          itemStyle={{ color: '#fff' }}
        />
        <Area 
          type="monotone" 
          dataKey="value" 
          stroke={color} 
          fillOpacity={1} 
          fill={`url(#color${color.replace('#', '')})`} 
          strokeWidth={2}
          animationDuration={2000}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

// --- Main Application ---

export default function App() {
  const [activeStage, setActiveStage] = useState(0);
  
  const { scrollYProgress } = useScroll();
  const springScroll = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const backgroundY = useTransform(springScroll, [0, 1], ["0%", "30%"]);
  
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const rotate = useTransform(scrollYProgress, [0, 0.2], [0, -5]);

  const engagementData = useMemo(() => [
    { name: 'Jan', value: 45 },
    { name: 'Feb', value: 52 },
    { name: 'Mar', value: 68 },
    { name: 'Apr', value: 85 },
    { name: 'May', value: 92 },
  ], []);

  const trustData = useMemo(() => [
    { name: 'Q1', value: 30 },
    { name: 'Q2', value: 45 },
    { name: 'Q3', value: 60 },
    { name: 'Q4', value: 80 },
    { name: 'Q5', value: 95 },
  ], []);

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const generateInsights = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze Nike's digital presence based on these metrics: 
        Engagement: 92% (+47% growth)
        Brand Trust: 95% (+65% growth)
        Media Mix: Paid (High control/cost), Owned (Full control/medium cost), Earned (Low control/low cost/very high trust).
        Provide a concise, professional analysis in 3 bullet points.`,
      });
      setAiAnalysis(response.text || "Analysis unavailable.");
    } catch (error) {
      console.error("AI Analysis failed:", error);
      setAiAnalysis("Failed to generate AI insights. Please check your connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    // Auto-advance journey flow stages
    const interval = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % 6);
    }, 3000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-emerald-500/30 overflow-x-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div 
          style={{ y: backgroundY }}
          className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.03)_0%,transparent_50%)]" 
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay" />
      </div>

      {/* Academic Header */}
      <div className="relative z-50 px-6 py-4 border-b border-white/5 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
          <div className="flex flex-col items-center md:items-start">
            <span className="text-zinc-300 font-bold">Hindustan Institute of Technology and Science</span>
            <span>Department of Computer Science and Engineering</span>
          </div>
          <div className="flex flex-col items-center md:items-end">
            <span>EAD 51002 – Digital Marketing Analytics</span>
            <span className="text-emerald-500 font-bold">Assignment #2</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-20 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center mix-blend-difference">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-white rounded-full flex items-center justify-center text-black font-black italic">N</div>
          <span className="text-xs font-mono tracking-[0.4em] uppercase">Analytics</span>
        </div>
        <div className="hidden md:flex gap-12 text-[10px] font-mono uppercase tracking-widest">
          <a href="#intro" className="hover:text-emerald-500 transition-colors">Introduction</a>
          <a href="#media" className="hover:text-emerald-500 transition-colors">Media Analysis</a>
          <a href="#journey" className="hover:text-emerald-500 transition-colors">User Journey</a>
          <a href="#insights" className="hover:text-emerald-500 transition-colors">Insights</a>
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-500 font-bold">
          By Janarthan S
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center px-6 z-10">
        <motion.div 
          style={{ scale, opacity, rotate }}
          className="text-center relative"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md"
          >
            <Sparkles size={14} className="text-emerald-500" />
            <span className="text-xs font-mono tracking-widest uppercase text-zinc-400">Case Study Title</span>
          </motion.div>
          
          <h1 className="text-[12vw] md:text-[8vw] font-black tracking-tighter leading-[0.8] uppercase italic mb-4 font-serif">
            <span className="block">Digital Presence</span>
            <span className="text-emerald-500">Analysis of Nike</span>
          </h1>

          <div className="text-sm font-bold uppercase italic text-white mb-8 tracking-widest">
            By Janarthan S
          </div>

          <div className="flex justify-center gap-4 text-xs font-mono uppercase tracking-[0.3em] text-zinc-500 mb-12">
            <span>Paid Media</span>
            <span className="text-emerald-500">•</span>
            <span>Owned Media</span>
            <span className="text-emerald-500">•</span>
            <span>Earned Media</span>
          </div>

          {/* Flying Shoe 1 */}
          <FloatingElement className="absolute -top-20 -right-20 md:-right-40 w-64 md:w-96 z-20" delay={0.2} yOffset={40}>
            <img 
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=800&fit=crop" 
              alt="Nike Air Max" 
              className="w-full h-auto drop-shadow-[0_35px_35px_rgba(0,0,0,0.5)] rotate-[-15deg] grayscale hover:grayscale-0 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
          </FloatingElement>

          {/* Flying Shoe 2 */}
          <FloatingElement className="absolute -bottom-20 -left-20 md:-left-40 w-48 md:w-80 z-20" delay={1} yOffset={30} duration={5}>
            <img 
              src="https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&h=800&fit=crop" 
              alt="Nike Air Max" 
              className="w-full h-auto drop-shadow-[0_35px_35px_rgba(0,0,0,0.5)] rotate-[25deg] grayscale hover:grayscale-0 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
          </FloatingElement>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-12 text-zinc-500 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] font-mono">Scroll to Explore</span>
          <ChevronDown size={20} />
        </motion.div>
      </section>

      {/* Introduction */}
      <section id="intro" className="relative py-32 px-6 z-10 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-24 items-center">
          <div>
            <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">🧭 Introduction</span>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-none mb-8 font-serif">
              Building <span className="text-emerald-500">Experiences</span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed mb-8">
              In today’s digital ecosystem, brands do not simply sell products — they build experiences, communities, and emotional connections through multiple online channels.
            </p>
            <p className="text-zinc-500 leading-relaxed">
              This case study analyses how Nike maintains a powerful digital presence using a strategic mix of Paid, Owned, and Earned Media. The objective is to understand how digital marketing analytics influences brand visibility, engagement, and customer trust.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <GlassCard className="col-span-2">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Zap size={24} />
                </div>
                <h3 className="text-xl font-bold uppercase italic">Choice of Product</h3>
              </div>
              <p className="text-zinc-400 text-sm mb-4">
                <span className="text-white font-bold">Product Selected: Nike Air Max Series</span>
              </p>
              <ul className="space-y-2 text-zinc-500 text-xs">
                <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-500" /> Strong global digital branding</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-500" /> High social media engagement</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-500" /> Innovative storytelling campaigns</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-500" /> Consistent customer interaction</li>
              </ul>
            </GlassCard>
            <GlassCard>
              <h4 className="text-emerald-500 font-mono text-[10px] uppercase tracking-widest mb-2">Founded</h4>
              <div className="text-2xl font-black italic">1964</div>
            </GlassCard>
            <GlassCard>
              <h4 className="text-emerald-500 font-mono text-[10px] uppercase tracking-widest mb-2">Headquarters</h4>
              <div className="text-2xl font-black italic">Oregon</div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Background Research */}
      <section className="relative py-32 px-6 z-10 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">📚 Background Research</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
              The <span className="text-emerald-500">Digital Transformation</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <GlassCard>
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold mb-4 uppercase italic">Personalized</h3>
              <p className="text-zinc-500 text-sm">Nike shifted from traditional advertising to personalized digital experiences and mobile-first campaigns.</p>
            </GlassCard>
            <GlassCard>
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                <Database size={24} />
              </div>
              <h3 className="text-xl font-bold mb-4 uppercase italic">Data-Driven</h3>
              <p className="text-zinc-500 text-sm">Community engagement platforms and data-driven marketing analytics form the core of Nike's modern strategy.</p>
            </GlassCard>
            <GlassCard>
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                <Globe size={24} />
              </div>
              <h3 className="text-xl font-bold mb-4 uppercase italic">Direct-to-Consumer</h3>
              <p className="text-zinc-500 text-sm">Digital media allows Nike to directly communicate with customers without relying only on retailers.</p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Media Analysis */}
      <section id="media" className="relative py-32 px-6 z-10 max-w-7xl mx-auto">
        <div className="space-y-32">
          {/* Paid Media */}
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div className="relative">
              <div className="absolute -top-20 -left-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]" />
              <FloatingElement yOffset={30}>
                <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-zinc-900 shadow-2xl">
                  <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&h=800&fit=crop" alt="Paid Media - Nike Ad Campaign" className="w-full h-full object-cover opacity-50 grayscale" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Zap size={48} className="text-emerald-500 mx-auto mb-4" />
                      <h4 className="text-3xl font-black uppercase italic tracking-tighter">Paid Media</h4>
                    </div>
                  </div>
                </div>
              </FloatingElement>
            </div>
            <div className="space-y-8">
              <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] block">📢 Paid Media Analysis</span>
              <h3 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Visibility through <span className="text-emerald-500">Investment</span></h3>
              <div className="grid grid-cols-2 gap-4">
                <a href="https://www.instagram.com/nike/" target="_blank" rel="noopener noreferrer" className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all cursor-pointer block">
                  <h5 className="text-white font-bold text-xs uppercase mb-2">Social Ads</h5>
                  <p className="text-zinc-500 text-[10px]">Instagram sponsored posts & YouTube video ads.</p>
                  <span className="text-emerald-500 text-[9px] mt-2 inline-block">View Nike Instagram →</span>
                </a>
                <a href="https://www.youtube.com/user/nike" target="_blank" rel="noopener noreferrer" className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all cursor-pointer block">
                  <h5 className="text-white font-bold text-xs uppercase mb-2">SEM</h5>
                  <p className="text-zinc-500 text-[10px]">Google Ads targeting sports keywords.</p>
                  <span className="text-emerald-500 text-[9px] mt-2 inline-block">View Nike YouTube →</span>
                </a>
              </div>
              <p className="text-zinc-400 leading-relaxed">
                Nike focuses less on product selling and more on emotional storytelling, increasing conversion indirectly. This results in increased brand recall and targeted audience reach.
              </p>
            </div>
          </div>

          {/* Owned Media */}
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div className="order-2 lg:order-1 space-y-8">
              <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] block">🏠 Owned Media Analysis</span>
              <h3 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Platforms of <span className="text-emerald-500">Control</span></h3>
              <div className="space-y-4">
                {[
                  { title: "Official Website", desc: "The central hub for product storytelling.", link: "https://www.nike.com" },
                  { title: "Nike Mobile App", desc: "Personalized recommendations & member-exclusive content.", link: "https://apps.apple.com/app/nike-shoes-apparel-stories/id1095459556" },
                  { title: "Email Marketing", desc: "Direct communication and loyalty building.", link: "https://www.nike.com/member/settings" },
                ].map((item, i) => (
                  <a key={i} href={item.link} target="_blank" rel="noopener noreferrer" className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all cursor-pointer">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                      <ShieldCheck size={20} />
                    </div>
                    <div className="flex-1">
                      <h5 className="text-white font-bold text-sm uppercase">{item.title}</h5>
                      <p className="text-zinc-500 text-xs">{item.desc}</p>
                      <span className="text-emerald-500 text-[9px] mt-1 inline-block">Visit →</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
            <div className="order-1 lg:order-2 relative">
              <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]" />
              <FloatingElement yOffset={-30} delay={0.5}>
                <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-zinc-900 shadow-2xl">
                  <img src="https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1200&h=800&fit=crop" alt="Owned Media - Nike Digital Presence" className="w-full h-full object-cover opacity-50 grayscale" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <ShoppingBag size={48} className="text-emerald-500 mx-auto mb-4" />
                      <h4 className="text-3xl font-black uppercase italic tracking-tighter">Owned Media</h4>
                    </div>
                  </div>
                </div>
              </FloatingElement>
            </div>
          </div>

          {/* Earned Media */}
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div className="relative">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]" />
              <FloatingElement yOffset={30} delay={1}>
                <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-zinc-900 shadow-2xl">
                  <img src="https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1200&h=800&fit=crop" alt="Earned Media - Nike Community" className="w-full h-full object-cover opacity-50 grayscale" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Heart size={48} className="text-emerald-500 mx-auto mb-4" />
                      <h4 className="text-3xl font-black uppercase italic tracking-tighter">Earned Media</h4>
                    </div>
                  </div>
                </div>
              </FloatingElement>
            </div>
            <div className="space-y-8">
              <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] block">💬 Earned Media Analysis</span>
              <h3 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Organic <span className="text-emerald-500">Trust</span></h3>
              <p className="text-zinc-400 leading-relaxed">
                Earned media is publicity gained organically through customer interactions. Nike benefits greatly from community participation, social media shares, and viral campaigns.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <a href="https://www.instagram.com/explore/tags/justdoit/" target="_blank" rel="noopener noreferrer" className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all cursor-pointer block">
                  <h5 className="text-white font-bold text-xs uppercase mb-2">UGC</h5>
                  <p className="text-zinc-500 text-[10px]">Users posting workout achievements promote the brand organically.</p>
                  <span className="text-emerald-500 text-[9px] mt-2 inline-block">#JustDoIt →</span>
                </a>
                <a href="https://www.nike.com/athletes" target="_blank" rel="noopener noreferrer" className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/50 transition-all cursor-pointer block">
                  <h5 className="text-white font-bold text-xs uppercase mb-2">Endorsements</h5>
                  <p className="text-zinc-500 text-[10px]">Athlete endorsements and social media shares drive high trust.</p>
                  <span className="text-emerald-500 text-[9px] mt-2 inline-block">Nike Athletes →</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Media Comparison Table */}
      <section className="relative py-32 px-6 z-10 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">📊 Digital Media Comparison</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">Media <span className="text-emerald-500">Matrix</span></h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-6 text-left text-xs font-mono uppercase tracking-widest text-zinc-500">Media Type</th>
                <th className="p-6 text-left text-xs font-mono uppercase tracking-widest text-zinc-500">Control</th>
                <th className="p-6 text-left text-xs font-mono uppercase tracking-widest text-zinc-500">Cost</th>
                <th className="p-6 text-left text-xs font-mono uppercase tracking-widest text-zinc-500">Trust Level</th>
                <th className="p-6 text-left text-xs font-mono uppercase tracking-widest text-zinc-500">Example</th>
              </tr>
            </thead>
            <tbody>
              {[
                { type: "Paid Media", control: "High", cost: "High", trust: "Medium", example: "Ads" },
                { type: "Owned Media", control: "Full", cost: "Medium", trust: "High", example: "Website/App" },
                { type: "Earned Media", control: "Low", cost: "Low", trust: "Very High", example: "Reviews" },
              ].map((row, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-6 text-white font-bold uppercase italic">{row.type}</td>
                  <td className="p-6 text-zinc-400">{row.control}</td>
                  <td className="p-6 text-zinc-400">{row.cost}</td>
                  <td className="p-6 text-emerald-500 font-bold">{row.trust}</td>
                  <td className="p-6 text-zinc-500 font-mono text-xs">{row.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive User Journey */}
      <section id="journey" className="relative py-32 px-6 z-10 overflow-hidden bg-zinc-900/30">
        <div className="max-w-4xl mx-auto text-center mb-24">
          <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">🎥 Interactive Section</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 uppercase italic font-serif">User Journey Flow</h2>
          <p className="text-zinc-500">Visualizing the customer journey from awareness to advocacy.</p>
        </div>

        <div className="relative max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 px-12">
          <div className="absolute top-1/2 left-0 w-full h-px bg-white/10 -translate-y-1/2 hidden md:block" />
          
          <DataNode icon={Eye} label="Awareness" active={activeStage === 0} delay={0.1} />
          <DataNode icon={Zap} label="Engagement" active={activeStage === 1} delay={0.2} />
          <DataNode icon={Activity} label="Interaction" active={activeStage === 2} delay={0.3} />
          <DataNode icon={ShieldCheck} label="Trust" active={activeStage === 3} delay={0.4} />
          <DataNode icon={ShoppingBag} label="Purchase" active={activeStage === 4} delay={0.5} />
          <DataNode icon={Heart} label="Advocacy" active={activeStage === 5} delay={0.6} />

          <AnimatePresence>
            <motion.div
              key={activeStage}
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              className="absolute top-1/2 -translate-y-1/2 h-2 w-2 bg-emerald-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,1)] z-20"
              style={{ left: `${(activeStage / 5) * 100}%` }}
            />
          </AnimatePresence>
        </div>
      </section>

      {/* Video Explanation */}
      <section className="relative py-32 px-6 z-10 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">🎙️ Case Study Explanation</span>
          <h3 className="text-3xl md:text-5xl font-black tracking-tighter mb-6 uppercase italic">Expert Analysis</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-video rounded-3xl overflow-hidden bg-white/5 border border-white/10 relative group shadow-2xl shadow-emerald-500/10">
            <iframe 
              src="https://drive.google.com/file/d/1MhuKoO6ajmE3Dko8x98mrnG7nrdyTX5_/preview"
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
          <div className="aspect-video rounded-3xl overflow-hidden bg-white/5 border border-white/10 relative group shadow-2xl shadow-emerald-500/10">
            <iframe 
              src="https://drive.google.com/file/d/14qCF0LmyL78ernQbjLF-aTzvHRgcXKfK/preview"
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-zinc-400 max-w-2xl mx-auto leading-relaxed italic">
            “This case study explores how Nike leverages paid, owned, and earned media to create a powerful digital ecosystem. Instead of promoting products alone, Nike builds emotional connections through storytelling and community participation…”
          </p>
        </div>
      </section>

      {/* Insights Dashboard */}
      <section id="insights" className="relative py-32 px-6 z-10 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">📈 Key Insights</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 uppercase italic font-serif">Analytics <span className="text-emerald-500">Dashboard</span></h2>
          <p className="text-zinc-500 mb-8">Nike’s success lies in balancing data analytics with emotional branding.</p>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={generateInsights}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 text-black font-bold uppercase italic text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            {isAnalyzing ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />}
            {isAnalyzing ? "Analyzing..." : "Generate AI Insights"}
          </motion.button>
        </div>

        <AnimatePresence>
          {aiAnalysis && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-12 overflow-hidden"
            >
              <GlassCard className="bg-emerald-500/10 border-emerald-500/30">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-emerald-500 text-black">
                    <Cpu size={20} />
                  </div>
                  <div>
                    <h4 className="text-emerald-500 font-mono text-xs uppercase tracking-widest mb-2">Gemini AI Analysis</h4>
                    <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
                      {aiAnalysis}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid md:grid-cols-2 gap-12">
          <GlassCard>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="text-zinc-400 text-sm font-mono uppercase tracking-widest mb-1">User Engagement</h4>
                <div className="text-3xl font-black text-white">92% <span className="text-emerald-500 text-sm font-normal">+47%</span></div>
              </div>
              <Activity className="text-emerald-500" size={32} />
            </div>
            <MetricsChart data={engagementData} color="#10b981" />
          </GlassCard>

          <GlassCard>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="text-zinc-400 text-sm font-mono uppercase tracking-widest mb-1">Brand Trust</h4>
                <div className="text-3xl font-black text-white">95% <span className="text-emerald-500 text-sm font-normal">+65%</span></div>
              </div>
              <ShieldCheck className="text-blue-500" size={32} />
            </div>
            <MetricsChart data={trustData} color="#3b82f6" />
          </GlassCard>
        </div>

        <div className="mt-12 grid md:grid-cols-4 gap-6">
          {[
            { title: "Awareness", desc: "Paid media creates initial awareness." },
            { title: "Relationships", desc: "Owned media builds long-term relationships." },
            { title: "Trust", desc: "Earned media generates authentic trust." },
            { title: "Analytics", desc: "Analytics connects all three media types." },
          ].map((insight, i) => (
            <GlassCard key={i} className="p-6">
              <h5 className="text-emerald-500 font-bold text-xs uppercase mb-2 italic">{insight.title}</h5>
              <p className="text-zinc-500 text-[10px] leading-relaxed">{insight.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Innovation & Novelty */}
      <section className="relative py-32 px-6 z-10 max-w-7xl mx-auto">
        <GlassCard className="bg-emerald-500/5 border-emerald-500/20">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="h-24 w-24 rounded-3xl bg-emerald-500 flex items-center justify-center text-black shrink-0">
              <Sparkles size={48} />
            </div>
            <div>
              <span className="text-emerald-500 font-mono text-xs uppercase tracking-[0.3em] mb-4 block">💡 Innovation & Novelty</span>
              <h3 className="text-3xl font-black uppercase italic mb-4">Transforming Traditional Assignments</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                This project is presented as an immersive digital experience, combining interactive website design, animated UI storytelling, video explanation, and user flow visualization. The aim is to move beyond static reports into the future of academic presentations.
              </p>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Conclusion */}
      <section className="relative h-screen flex flex-col items-center justify-center px-6 z-10 text-center overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10"
        >
          <h2 className="text-5xl md:text-8xl font-black tracking-tighter mb-12 uppercase italic leading-none">
            Building Meaningful <br />
            <span className="text-emerald-500">Digital Ecosystems</span>
          </h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-12">
            Nike demonstrates how brands can combine analytics, storytelling, and community engagement to sustain long-term digital success.
          </p>
          
          <div className="text-[10px] font-mono uppercase tracking-[0.5em] text-zinc-500">
            Case Study Concluded
          </div>
        </motion.div>

        {/* Background Glow Expansion */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.1)_0%,transparent_70%)] pointer-events-none"
        />
      </section>

      {/* Footer */}
      <footer className="relative py-24 px-6 z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 bg-emerald-500 rounded-full flex items-center justify-center text-black font-black italic">N</div>
              <span className="text-xl font-black tracking-tighter uppercase italic">Nike Analytics</span>
            </div>
            <p className="text-zinc-500 text-xs max-w-xs">
              A digital marketing analytics case study exploring the powerful ecosystem of Nike.
            </p>
          </div>
          
          <div className="text-center md:text-right space-y-2">
            <div className="text-white font-bold uppercase italic">By Janarthan S</div>
            <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest">B.Tech AIDS – VI Semester</div>
            <div className="text-zinc-600 text-[8px] font-mono uppercase tracking-widest">Hindustan Institute of Technology and Science</div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[8px] font-mono uppercase tracking-[0.3em] text-zinc-700">
          <span>© 2026 Digital Marketing Analytics Case Study.</span>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">Academic Project</a>
            <a href="#" className="hover:text-white transition-colors">Vite + React + Motion</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
