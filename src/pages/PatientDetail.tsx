import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Activity, AlertTriangle, FileText, Download, TrendingUp, Calendar, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { motion, AnimatePresence } from "framer-motion";

export default function PatientDetail() {
  const { id } = useParams();
  const [patient, setPatient] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "history">("overview");
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/patients/${id}`).then(res => res.json()),
      fetch(`/api/patients/${id}/predictions`).then(res => res.json()),
      fetch(`/api/patients/${id}/history`).then(res => res.json())
    ]).then(([patientData, predictionData, historyData]) => {
      setPatient(patientData);
      setPrediction(predictionData);
      setHistory(historyData);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="p-8 text-center text-slate-500">Bemor ma'lumotlari yuklanmoqda...</div>;
  if (!patient) return <div className="p-8 text-center text-rose-500">Bemor topilmadi</div>;

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
        <Link to="/doctor" className="inline-flex items-center text-slate-400 hover:text-indigo-600 transition-colors font-black text-sm uppercase tracking-widest group bg-white/50 backdrop-blur-sm px-6 py-3 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md">
          <ArrowLeft className="w-5 h-5 mr-3 group-hover:-translate-x-1 transition-transform" />
          Panelga qaytish
        </Link>
        <button className="flex items-center justify-center gap-3 bg-white border-2 border-slate-100 px-8 py-4 rounded-2xl text-sm font-black text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5 group">
          <Download className="w-5 h-5 text-indigo-400 group-hover:text-indigo-600 transition-colors" />
          Hisobotni yuklab olish
        </button>
      </div>

      <div className="flex gap-10 border-b-2 border-slate-100 px-2 overflow-x-auto hide-scrollbar relative z-10">
        <button 
          onClick={() => setActiveTab("overview")}
          className={`pb-6 text-sm font-black uppercase tracking-widest transition-colors relative whitespace-nowrap ${activeTab === "overview" ? "text-indigo-600" : "text-slate-400 hover:text-slate-800"}`}
        >
          Umumiy xulosa
          {activeTab === "overview" && (
            <motion.div layoutId="activeTab" className="absolute bottom-[-2px] left-0 right-0 h-1.5 bg-indigo-600 rounded-t-full shadow-[0_-4px_10px_rgba(79,70,229,0.3)]" />
          )}
        </button>
        <button 
          onClick={() => setActiveTab("history")}
          className={`pb-6 text-sm font-black uppercase tracking-widest transition-colors relative whitespace-nowrap ${activeTab === "history" ? "text-indigo-600" : "text-slate-400 hover:text-slate-800"}`}
        >
          Tarix va Dinamika
          {activeTab === "history" && (
            <motion.div layoutId="activeTab" className="absolute bottom-[-2px] left-0 right-0 h-1.5 bg-indigo-600 rounded-t-full shadow-[0_-4px_10px_rgba(79,70,229,0.3)]" />
          )}
        </button>
      </div>

      {activeTab === "overview" && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -20 }}
          className="space-y-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Patient Profile */}
            <div className="bg-white p-8 sm:p-12 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 lg:col-span-1 flex flex-col relative overflow-hidden group hover:shadow-slate-200/60 transition-all duration-500">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/80 rounded-full blur-3xl -mr-20 -mt-20 z-0 transition-transform duration-1000 group-hover:scale-110"></div>
              <div className="flex items-center justify-between mb-12 relative z-10">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Bemor profili</h2>
                <span className="text-xs font-black font-mono bg-indigo-100 text-indigo-700 px-5 py-2.5 rounded-xl tracking-widest shadow-sm border border-indigo-200">{patient.id}</span>
              </div>
              
              <div className="space-y-6 flex-grow relative z-10">
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Ism</div>
                  <div className="text-3xl font-black text-slate-900 tracking-tight">{patient.name}</div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Yosh / Jins</div>
                    <div className="text-2xl font-black text-slate-900">{patient.age} / {patient.sex}</div>
                  </div>
                  <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Kasallik davomiyligi</div>
                    <div className="text-2xl font-black text-slate-900">{patient.diseaseDuration} yil</div>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-12 border-t-2 border-slate-100 relative z-10">
                <h3 className="text-sm font-black text-slate-900 mb-8 uppercase tracking-widest flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-100 rounded-xl">
                    <Activity className="w-5 h-5 text-indigo-600" />
                  </div>
                  SI Xavfini baholash
                </h3>
                
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 mb-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-sm font-black text-slate-500 uppercase tracking-widest">Joriy Larsen bali</span>
                    <span className="text-5xl font-black text-indigo-600 tracking-tighter">{prediction.larsenScore.toFixed(1)}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden shadow-inner">
                    <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-1000 ease-out shadow-md" style={{ width: `${(prediction.larsenScore / 5) * 100}%` }}></div>
                  </div>
                </div>

                <div className={`p-8 rounded-[2rem] border-2 shadow-sm transition-all duration-300 hover:shadow-md ${
                  prediction.riskClassification === "Yuqori" ? "bg-rose-50 border-rose-200 hover:border-rose-300" :
                  prediction.riskClassification === "O'rtacha" ? "bg-amber-50 border-amber-200 hover:border-amber-300" :
                  "bg-emerald-50 border-emerald-200 hover:border-emerald-300"
                }`}>
                  <div className="flex items-center gap-5 mb-5">
                    <div className={`p-4 rounded-2xl shadow-inner border ${
                      prediction.riskClassification === "Yuqori" ? "bg-rose-100 text-rose-600 border-rose-200" :
                      prediction.riskClassification === "O'rtacha" ? "bg-amber-100 text-amber-600 border-amber-200" :
                      "bg-emerald-100 text-emerald-600 border-emerald-200"
                    }`}>
                      {prediction.riskClassification === "Yuqori" ? <AlertTriangle className="w-7 h-7" /> : <Activity className="w-7 h-7" />}
                    </div>
                    <span className={`font-black text-3xl tracking-tight ${
                      prediction.riskClassification === "Yuqori" ? "text-rose-900" :
                      prediction.riskClassification === "O'rtacha" ? "text-amber-900" :
                      "text-emerald-900"
                    }`}>{prediction.riskClassification} xavf</span>
                  </div>
                  <p className={`text-lg font-bold leading-relaxed ${
                    prediction.riskClassification === "Yuqori" ? "text-rose-800" :
                    prediction.riskClassification === "O'rtacha" ? "text-amber-800" :
                    "text-emerald-800"
                  }`}>
                    24 oy ichida sezilarli rivojlanish ehtimoli <span className="font-black text-2xl bg-white/60 px-3 py-1.5 rounded-xl ml-2 shadow-sm">{(prediction.progressionProbability * 100).toFixed(0)}%</span>
                  </p>
                </div>
              </div>
            </div>

            {/* AI Progression Prediction */}
            <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-100 lg:col-span-2 flex flex-col relative overflow-hidden group hover:shadow-slate-200/60 transition-all duration-500">
              <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 z-0 transition-transform duration-1000 group-hover:scale-110"></div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-6 relative z-10">
                <h2 className="text-3xl font-black text-slate-900 flex items-center gap-4 tracking-tight">
                  <div className="p-3 bg-indigo-100 rounded-2xl shadow-inner border border-indigo-50">
                    <TrendingUp className="w-7 h-7 text-indigo-600" />
                  </div>
                  Uzoq muddatli rivojlanish prognozi
                </h2>
                <div className="flex gap-3">
                  <span className="flex items-center text-xs font-black text-slate-500 uppercase tracking-widest bg-slate-50 px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
                    <span className="w-3 h-3 rounded-full bg-indigo-600 mr-3 shadow-sm shadow-indigo-300"></span>
                    Bashorat qilingan
                  </span>
                </div>
              </div>

              <div className="h-96 w-full flex-grow relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={prediction.trajectory} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tickFormatter={(val) => `${val}-oy`} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 700 }} dy={15} />
                    <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 700 }} dx={-15} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', padding: '16px 20px', fontWeight: 700 }}
                      formatter={(value: number) => [value.toFixed(1), 'Larsen bali']}
                      labelFormatter={(label) => `${label}-oy`}
                    />
                    <ReferenceLine y={3} stroke="#f59e0b" strokeDasharray="4 4" label={{ position: 'insideTopLeft', value: 'O\'rtacha deformatsiya chegarasi', fill: '#d97706', fontSize: 12, fontWeight: 700 }} />
                    <ReferenceLine y={4} stroke="#ef4444" strokeDasharray="4 4" label={{ position: 'insideTopLeft', value: 'Og\'ir deformatsiya chegarasi', fill: '#b91c1c', fontSize: 12, fontWeight: 700 }} />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#4f46e5" 
                      strokeWidth={5} 
                      dot={{ r: 6, fill: '#4f46e5', strokeWidth: 3, stroke: '#fff' }} 
                      activeDot={{ r: 10, strokeWidth: 0, fill: '#4338ca' }} 
                      animationDuration={2000}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

      {/* Joint Specific Analysis */}
      <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <h2 className="text-3xl font-black text-slate-900 mb-10 flex items-center gap-4 tracking-tight relative z-10">
          <div className="p-3 bg-indigo-100 rounded-2xl shadow-inner border border-indigo-50">
            <Activity className="w-7 h-7 text-indigo-600" />
          </div>
          Bo'g'imlar bo'yicha tahlil (Kompyuter ko'rishi)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-8">Metakarpofalangeal (MKF) bo'g'imlar</h3>
            <div className="flex gap-4">
              {prediction.jointScores.MCP.map((score: number, idx: number) => (
                <div key={idx} className="flex-1 flex flex-col items-center group">
                  <div className={`w-full h-16 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-md transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-lg ${
                    score >= 3 ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-200" : score >= 2 ? "bg-gradient-to-br from-amber-400 to-amber-600 shadow-amber-200" : "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-200"
                  }`}>
                    {score}
                  </div>
                  <div className="w-full text-center text-xs font-black text-slate-400 mt-4 tracking-widest group-hover:text-slate-600 transition-colors">D{idx + 1}</div>
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-slate-600 mt-8 leading-relaxed bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              SI tahlili MKF D2 va D3 da sezilarli subluksatsiyani ko'rsatmoqda, bu erta ulnar og'ish bilan mos keladi.
            </p>
          </div>

          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-8">Proksimal interfalangeal (PIF) bo'g'imlar</h3>
            <div className="flex gap-4">
              {prediction.jointScores.PIP.map((score: number, idx: number) => (
                <div key={idx} className="flex-1 flex flex-col items-center group">
                  <div className={`w-full h-16 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-md transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-lg ${
                    score >= 3 ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-200" : score >= 2 ? "bg-gradient-to-br from-amber-400 to-amber-600 shadow-amber-200" : score >= 1 ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-200" : "bg-slate-300 shadow-slate-200"
                  }`}>
                    {score}
                  </div>
                  <div className="w-full text-center text-xs font-black text-slate-400 mt-4 tracking-widest group-hover:text-slate-600 transition-colors">D{idx + 1}</div>
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-slate-600 mt-8 leading-relaxed bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              PIF bo'g'imlarida minimal o'zgarishlar aniqlandi. D2 da oqqush bo'yni deformatsiyasining ilk belgilari.
            </p>
          </div>
        </div>
      </div>
      </motion.div>
      )}

      {activeTab === "history" && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -20 }}
          className="space-y-8"
        >
          {history.map((record, index) => (
            <div key={record.id} className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200/60 group">
              <div 
                className="p-8 sm:p-10 cursor-pointer hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row gap-8 justify-between items-start sm:items-center relative"
                onClick={() => setExpandedHistory(expandedHistory === record.id ? null : record.id)}
              >
                <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-b from-indigo-400 to-purple-500 transition-all duration-300 group-hover:w-3"></div>
                <div className="flex items-center gap-8 pl-6">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-inner border border-indigo-100 transition-transform duration-300 group-hover:scale-110">
                    <Calendar className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="font-black text-slate-900 text-2xl mb-2 tracking-tight group-hover:text-indigo-900 transition-colors">Klinik baholash va AI tahlili</div>
                    <div className="text-sm font-bold text-slate-500 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      {record.date}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-10 w-full sm:w-auto justify-between sm:justify-end pl-6 sm:pl-0">
                  <div className="flex gap-12">
                    <div className="text-center">
                      <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Larsen bali</div>
                      <div className="font-black text-4xl text-slate-900 tracking-tight">{record.larsenScore.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Xavf</div>
                      <div className={`font-black text-3xl tracking-tight ${record.risk === 'Yuqori' ? 'text-rose-600' : record.risk === "O'rtacha" ? 'text-amber-600' : 'text-emerald-600'}`}>{record.risk}</div>
                    </div>
                  </div>
                  <div className={`p-4 rounded-2xl transition-all duration-300 ${expandedHistory === record.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                    {expandedHistory === record.id ? (
                      <ChevronUp className="w-6 h-6" />
                    ) : (
                      <ChevronDown className="w-6 h-6" />
                    )}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {expandedHistory === record.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t-2 border-slate-100 bg-slate-50/50"
                  >
                    <div className="p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-12">
                      <div className="space-y-8">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                          <div className="p-2 bg-indigo-100 rounded-xl">
                            <Activity className="w-5 h-5 text-indigo-600" />
                          </div>
                          Klinik ko'rsatkichlar
                        </h4>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <span className="text-sm font-bold text-slate-600">Og'riq darajasi (0-10)</span>
                            <span className="font-black text-2xl text-slate-900">{record.painLevel}</span>
                          </div>
                          <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <span className="text-sm font-bold text-slate-600">Ertalabki qotish (daq)</span>
                            <span className="font-black text-2xl text-slate-900">{record.stiffness}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="md:col-span-2 space-y-8 flex flex-col">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                          <div className="p-2 bg-indigo-100 rounded-xl">
                            <FileText className="w-5 h-5 text-indigo-600" />
                          </div>
                          Shifokor xulosasi
                        </h4>
                        <div className="bg-white p-8 rounded-3xl border border-slate-200 text-base font-bold text-slate-700 leading-relaxed shadow-sm hover:shadow-md transition-shadow flex-grow">
                          {record.notes}
                        </div>
                        <div className="flex justify-end mt-6">
                          <button className="flex items-center gap-3 text-sm font-black text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 px-8 py-4 rounded-2xl transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-0.5">
                            <FileText className="w-5 h-5" />
                            To'liq hisobotni ko'rish
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </motion.div>
      )}

    </div>
  );
}
