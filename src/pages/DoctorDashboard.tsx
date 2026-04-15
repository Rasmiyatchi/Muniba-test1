import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, ChevronRight, Activity, AlertTriangle, CheckCircle2, ChevronUp, ChevronDown, Users, TrendingUp, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

interface Patient {
  id: string;
  name: string;
  age: number;
  sex: string;
  diseaseDuration: number;
  risk: "Past" | "O'rtacha" | "Yuqori";
  larsenScore: number;
}

type SortConfig = {
  key: keyof Patient;
  direction: "asc" | "desc";
} | null;

export default function DoctorDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [riskFilter, setRiskFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetch("/api/patients")
      .then(res => res.json())
      .then(data => {
        setPatients(data);
        setLoading(false);
      });
  }, []);

  const handleSort = (key: keyof Patient) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const filteredAndSortedPatients = [...patients]
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRisk = riskFilter ? p.risk === riskFilter : true;
      return matchesSearch && matchesRisk;
    })
    .sort((a, b) => {
      if (!sortConfig) return 0;
      const { key, direction } = sortConfig;
      
      if (key === 'risk') {
        const riskWeight = { "Past": 1, "O'rtacha": 2, "Yuqori": 3 };
        const aWeight = riskWeight[a.risk as keyof typeof riskWeight] || 0;
        const bWeight = riskWeight[b.risk as keyof typeof riskWeight] || 0;
        if (aWeight < bWeight) return direction === "asc" ? -1 : 1;
        if (aWeight > bWeight) return direction === "asc" ? 1 : -1;
        return 0;
      }

      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });

  const SortIcon = ({ columnKey }: { columnKey: keyof Patient }) => {
    if (sortConfig?.key !== columnKey) return <ChevronDown className="w-4 h-4 opacity-20 inline-block ml-1" />;
    return sortConfig.direction === "asc" ? 
      <ChevronUp className="w-4 h-4 inline-block ml-1 text-indigo-600" /> : 
      <ChevronDown className="w-4 h-4 inline-block ml-1 text-indigo-600" />;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 px-4 sm:px-6 lg:px-8 pb-16">
      {/* Header & Stats */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="relative">
          <div className="absolute -left-8 -top-8 w-24 h-24 bg-indigo-100 rounded-full blur-3xl opacity-50 z-0"></div>
          <h1 className="text-5xl font-black tracking-tight text-slate-900 mb-3 relative z-10">Shifokor Paneli</h1>
          <p className="text-slate-500 text-xl font-medium relative z-10">Bemorlar holati va AI tahlillari monitoringi</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="bg-white px-8 py-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex items-center gap-6 relative overflow-hidden group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-8 -mt-8 z-0 transition-transform group-hover:scale-110"></div>
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner border border-indigo-100 relative z-10">
              <Users className="w-8 h-8" />
            </div>
            <div className="relative z-10">
              <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Jami bemorlar</div>
              <div className="text-4xl font-black text-slate-900 tracking-tight">{patients.length}</div>
            </div>
          </div>
          <div className="bg-white px-8 py-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex items-center gap-6 relative overflow-hidden group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -mr-8 -mt-8 z-0 transition-transform group-hover:scale-110"></div>
            <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 shadow-inner border border-rose-100 relative z-10">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="relative z-10">
              <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Yuqori xavf</div>
              <div className="text-4xl font-black text-slate-900 tracking-tight">
                {patients.filter(p => p.risk === "Yuqori").length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col md:flex-row items-center justify-between gap-6 relative z-20">
        <div className="relative w-full md:w-[450px]">
          <Search className="w-6 h-6 absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Bemor ism-sharifi yoki ID orqali qidirish..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-16 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-700 font-bold placeholder:font-medium transition-all shadow-sm hover:border-slate-200"
          />
        </div>
        <div className="relative w-full md:w-auto">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black uppercase tracking-wider text-sm transition-all duration-300 ${showFilters || riskFilter ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-2 border-slate-100 hover:border-slate-200 shadow-sm'}`}
          >
            <Filter className="w-5 h-5" />
            Filtrlar {riskFilter && <span className="w-2.5 h-2.5 rounded-full bg-white ml-2 shadow-sm"></span>}
          </button>
          
          {showFilters && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute right-0 top-full mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 z-30 origin-top-right"
            >
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Xavf darajasi bo'yicha</h3>
              <div className="space-y-3">
                {["Barchasi", "Yuqori", "O'rtacha", "Past"].map(risk => (
                  <label key={risk} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 cursor-pointer transition-colors group border border-transparent hover:border-slate-100">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      (risk === "Barchasi" ? riskFilter === null : riskFilter === risk) 
                        ? 'border-indigo-600 bg-indigo-600 shadow-md shadow-indigo-200 scale-110' 
                        : 'border-slate-300 group-hover:border-indigo-400'
                    }`}>
                      {(risk === "Barchasi" ? riskFilter === null : riskFilter === risk) && (
                        <div className="w-2.5 h-2.5 bg-white rounded-full shadow-sm" />
                      )}
                    </div>
                    <span className="text-base font-bold text-slate-700 group-hover:text-slate-900 transition-colors">{risk}</span>
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-100 overflow-hidden relative z-10">
        {loading ? (
          <div className="p-24 text-center">
            <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-8 shadow-sm"></div>
            <p className="text-slate-500 font-bold text-xl tracking-tight">Bemorlar ro'yxati yuklanmoqda...</p>
          </div>
        ) : (
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50/80 border-b-2 border-slate-100">
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:bg-slate-100 transition-colors group" onClick={() => handleSort('id')}>
                    <div className="flex items-center gap-2">Bemor ID <SortIcon columnKey="id" /></div>
                  </th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:bg-slate-100 transition-colors group" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-2">Ism-sharif <SortIcon columnKey="name" /></div>
                  </th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:bg-slate-100 transition-colors group" onClick={() => handleSort('age')}>
                    <div className="flex items-center gap-2">Yosh / Jins <SortIcon columnKey="age" /></div>
                  </th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:bg-slate-100 transition-colors group" onClick={() => handleSort('larsenScore')}>
                    <div className="flex items-center gap-2">Larsen Bali <SortIcon columnKey="larsenScore" /></div>
                  </th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:bg-slate-100 transition-colors group" onClick={() => handleSort('risk')}>
                    <div className="flex items-center gap-2">Xavf Darajasi <SortIcon columnKey="risk" /></div>
                  </th>
                  <th className="px-8 py-6 text-right text-xs font-black text-slate-400 uppercase tracking-widest">
                    Harakat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-50">
                {filteredAndSortedPatients.map((patient, index) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={patient.id} 
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="px-8 py-6 whitespace-nowrap">
                      <span className="font-mono text-sm font-bold text-slate-500 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200 shadow-sm">{patient.id}</span>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <div className="font-black text-slate-900 text-lg tracking-tight">{patient.name}</div>
                      <div className="text-sm font-medium text-slate-500 mt-1 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-indigo-400" />
                        Kasallik davomiyligi: {patient.diseaseDuration} yil
                      </div>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <div className="text-base text-slate-700 font-bold">{patient.age} yosh</div>
                      <div className="text-sm font-medium text-slate-500 mt-1">{patient.sex}</div>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        <div className="w-full max-w-[100px] bg-slate-100 rounded-full h-3 overflow-hidden shadow-inner">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${patient.larsenScore >= 3 ? 'bg-gradient-to-r from-rose-400 to-rose-600 shadow-rose-200' : patient.larsenScore >= 2 ? 'bg-gradient-to-r from-amber-400 to-amber-600 shadow-amber-200' : 'bg-gradient-to-r from-emerald-400 to-emerald-600 shadow-emerald-200'}`}
                            style={{ width: `${(patient.larsenScore / 5) * 100}%` }}
                          ></div>
                        </div>
                        <span className="font-black text-slate-700 text-lg">{patient.larsenScore.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <span className={`inline-flex items-center px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${
                        patient.risk === 'Yuqori' ? 'bg-rose-50 text-rose-600 border border-rose-200 shadow-sm shadow-rose-100' : 
                        patient.risk === "O'rtacha" ? 'bg-amber-50 text-amber-600 border border-amber-200 shadow-sm shadow-amber-100' : 
                        'bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-sm shadow-emerald-100'
                      }`}>
                        {patient.risk === 'Yuqori' && <AlertTriangle className="w-4 h-4 mr-2" />}
                        {patient.risk === "O'rtacha" && <Activity className="w-4 h-4 mr-2" />}
                        {patient.risk === 'Past' && <CheckCircle2 className="w-4 h-4 mr-2" />}
                        {patient.risk}
                      </span>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-right">
                      <Link 
                        to={`/doctor/patient/${patient.id}`}
                        className="inline-flex items-center justify-center p-3 text-slate-400 hover:text-white hover:bg-indigo-600 rounded-2xl transition-all duration-300 group-hover:translate-x-1 shadow-sm hover:shadow-lg hover:shadow-indigo-200"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            
            {filteredAndSortedPatients.length === 0 && !loading && (
              <div className="p-24 text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner border border-slate-100">
                  <Search className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Bemor topilmadi</h3>
                <p className="text-slate-500 font-medium text-lg">Qidiruv so'rovini yoki filtrlarni o'zgartirib ko'ring.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
