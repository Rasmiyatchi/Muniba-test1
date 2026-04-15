/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Activity, Stethoscope, User, ArrowRight, Sparkles, Scan } from "lucide-react";
import { motion } from "framer-motion";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientDetail from "./pages/PatientDetail";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
          <Link to="/" className="flex items-center gap-2.5 text-indigo-600 font-bold text-xl tracking-tight">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
            ArthroVision AI
          </Link>
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link to="/patient" className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors">
              <User className="w-4 h-4" />
              Bemor portali
            </Link>
            <Link to="/doctor" className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors">
              <Stethoscope className="w-4 h-4" />
              Shifokor paneli
            </Link>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-6 py-12">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/patient" element={<PatientDashboard />} />
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/doctor/patient/:id" element={<PatientDetail />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Home() {
  return (
    <div className="min-h-[85vh] flex items-center">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center w-full">
        {/* Left Content */}
        <div className="flex flex-col items-start text-left max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold mb-6 border border-indigo-100 shadow-sm">
            <Sparkles className="w-4 h-4" />
            OpenAI Vision API bilan ishlaydi
          </div>
          
          <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.15]">
            Sun'iy intellekt yordamida <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">revmatoid artritni</span> bashorat qilish
          </h1>
          
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            ArthroVision AI - bu revmatoid artrit bilan kasallangan bemorlarda qo'l deformatsiyasi rivojlanishini yuqori aniqlikda bashorat qilish uchun qo'l fotosuratlari va klinik ma'lumotlarni tahlil qiluvchi zamonaviy platforma.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link to="/patient" className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-200 hover:-translate-y-0.5">
              Bemor portaliga kirish
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/doctor" className="flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-2xl font-semibold hover:bg-slate-50 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
              <Stethoscope className="w-5 h-5 text-slate-400" />
              Shifokor paneli
            </Link>
          </div>
          
          <div className="mt-10 flex items-center gap-6 text-sm text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <Activity className="w-4 h-4" />
              </div>
              98% Aniqlik
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                <Scan className="w-4 h-4" />
              </div>
              Tezkor tahlil
            </div>
          </div>
        </div>

        {/* Right Content - AI Visual */}
        <div className="relative w-full max-w-lg mx-auto lg:max-w-none lg:ml-auto mt-12 lg:mt-0">
          {/* Decorative blobs */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-indigo-200/40 to-violet-200/40 rounded-full blur-3xl -z-10" />
          
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/40 bg-white">
            {/* Main Image */}
            <img 
              src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=800" 
              alt="Hand Analysis" 
              className="w-full h-[400px] sm:h-[500px] object-cover opacity-90 grayscale-[20%]"
              referrerPolicy="no-referrer"
            />
            
            {/* Scanning Overlay */}
            <motion.div 
              animate={{ top: ["-20%", "120%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-48 bg-gradient-to-b from-transparent via-indigo-500/10 to-indigo-500/30 border-b-2 border-indigo-400 z-10"
            />

            {/* Grid Overlay */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 z-0 mix-blend-overlay"></div>

            {/* Joint Markers */}
            <div className="absolute top-[45%] left-[32%] z-20">
              <span className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 border-2 border-white"></span>
              </span>
            </div>
            <div className="absolute top-[38%] left-[48%] z-20">
              <span className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" style={{ animationDelay: '0.5s' }}></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 border-2 border-white"></span>
              </span>
            </div>
            <div className="absolute top-[42%] left-[65%] z-20">
              <span className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" style={{ animationDelay: '1s' }}></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white"></span>
              </span>
            </div>

            {/* Floating UI Cards */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="absolute top-6 right-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 z-30"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">AI Tahlil natijasi</span>
              </div>
              <div className="flex items-end gap-3 mb-1">
                <div className="text-3xl font-extrabold text-slate-900">3.2</div>
                <div className="text-sm font-medium text-slate-500 mb-1">/ 5.0</div>
              </div>
              <div className="text-xs font-medium text-slate-500">Larsen bali (O'zgartirilgan)</div>
              
              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Rivojlanish xavfi:</span>
                  <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">Yuqori</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="absolute bottom-6 left-6 right-6 bg-slate-900/85 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-700/50 flex items-center justify-between z-30"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <Scan className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white mb-0.5">Bo'g'imlar skaner qilinmoqda</div>
                  <div className="text-xs text-slate-400">14 ta bo'g'im aniqlandi</div>
                </div>
              </div>
              <div className="text-indigo-400 text-sm font-mono">
                87%
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
