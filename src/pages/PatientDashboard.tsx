import React, { useState, useRef } from "react";
import { Upload, FileText, CheckCircle, AlertCircle, Camera, X, Image as ImageIcon, Scan, Activity, ArrowRight, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PatientDashboard() {
  const [step, setStep] = useState<"upload" | "questionnaire" | "result">("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [files, setFiles] = useState<Record<string, File | null>>({
    "Orqa ko'rinish": null,
    "Kaft ko'rinishi": null,
    "Tugilgan musht": null,
    "Yon ko'rinish": null
  });
  
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeView, setActiveView] = useState<string | null>(null);

  const handleFileSelect = (view: string) => {
    setActiveView(view);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && activeView) {
      setFiles(prev => ({ ...prev, [activeView]: e.target.files![0] }));
    }
  };

  const removeFile = (view: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFiles(prev => ({ ...prev, [view]: null }));
  };

  const handleUpload = async () => {
    const uploadedFiles = Object.values(files).filter(f => f !== null);
    if (uploadedFiles.length === 0) {
      setError("Iltimos, kamida bitta rasm yuklang.");
      return;
    }

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    uploadedFiles.forEach(file => {
      formData.append("images", file as File);
    });

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Xatolik yuz berdi");
      }

      setAnalysisResult(data.analysis);
      setStep("questionnaire");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmitQuestionnaire = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("result");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 px-4 sm:px-6 lg:px-8 pb-16">
      <div className="text-center mb-16 relative">
        <div className="absolute left-1/2 -top-10 -translate-x-1/2 w-40 h-40 bg-indigo-100 rounded-full blur-3xl opacity-50 z-0"></div>
        <h1 className="text-5xl md:text-6xl font-black tracking-tight text-slate-900 mb-6 relative z-10">Bemor portali</h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium relative z-10">
          Qo'l fotosuratlarini yuklang va sun'iy intellekt yordamida revmatoid artrit holatini tahlil qiling.
        </p>
      </div>
      
      <div className="flex items-center justify-between mb-20 relative max-w-3xl mx-auto px-4 sm:px-10">
        <div className="absolute left-10 right-10 top-1/2 -translate-y-1/2 h-2 bg-slate-100 -z-10 rounded-full" />
        <div className={`absolute left-10 top-1/2 -translate-y-1/2 h-2 bg-indigo-600 -z-10 rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(79,70,229,0.4)] ${step === "upload" ? "w-[10%]" : step === "questionnaire" ? "w-[50%]" : "w-[calc(100%-5rem)]"}`} />
        
        {[
          { id: "upload", icon: Camera, label: "Rasmlar" },
          { id: "questionnaire", icon: FileText, label: "So'rovnoma" },
          { id: "result", icon: Activity, label: "Natija" }
        ].map((s, i) => {
          const isActive = step === s.id;
          const isPast = (s.id === "upload" && step !== "upload") || (s.id === "questionnaire" && step === "result");
          
          return (
            <div key={s.id} className="flex flex-col items-center gap-5 relative z-10 bg-white/80 backdrop-blur-sm p-2 rounded-3xl">
              <div className={`w-20 h-20 rounded-[1.5rem] flex items-center justify-center font-bold shadow-xl transition-all duration-500 ${
                isActive 
                  ? "bg-indigo-600 text-white shadow-indigo-200/50 scale-110 ring-4 ring-indigo-50" 
                  : isPast
                  ? "bg-indigo-50 text-indigo-600 shadow-indigo-100/50 border-2 border-indigo-100"
                  : "bg-white text-slate-400 border-2 border-slate-100 shadow-slate-100/50"
              }`}>
                {isPast ? <CheckCircle className="w-8 h-8" /> : <s.icon className={`w-8 h-8 ${isActive ? "animate-pulse" : ""}`} />}
              </div>
              <span className={`text-sm font-black uppercase tracking-widest transition-colors duration-300 ${isActive ? "text-indigo-600" : isPast ? "text-slate-700" : "text-slate-400"}`}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {step === "upload" && (
          <motion.div 
            key="upload"
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 sm:p-12 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 z-0"></div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-12 relative z-10">
              <div className="w-20 h-20 rounded-[1.5rem] bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner border border-indigo-100 shrink-0">
                <Camera className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Qo'l fotosuratlarini yuklash</h2>
                <p className="text-slate-500 font-medium text-lg">Tahlil uchun 4 xil rakursdagi rasmlar kerak bo'ladi</p>
              </div>
            </div>
          
          {error && (
            <div className="mb-8 bg-rose-50 text-rose-700 p-5 rounded-2xl border border-rose-200 flex items-start gap-4 shadow-sm relative z-10">
              <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
              <p className="text-base font-bold">{error}</p>
            </div>
          )}

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12 relative z-10">
              {Object.entries(files).map(([view, file]) => (
                <div 
                  key={view} 
                  onClick={() => handleFileSelect(view)}
                  className={`relative h-64 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center cursor-pointer transition-all duration-300 overflow-hidden group ${
                    file ? "border-indigo-500 bg-indigo-50/50 shadow-lg shadow-indigo-100/50" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50 hover:shadow-xl hover:shadow-slate-200/50"
                  }`}
                >
                  {file ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10 p-6">
                      <button 
                        onClick={(e) => removeFile(view, e)}
                        className="absolute top-4 right-4 p-2.5 bg-white rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors shadow-md border border-slate-200 z-20 hover:scale-110"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 mb-4 shadow-inner border border-indigo-200">
                        <CheckCircle className="w-8 h-8" />
                      </div>
                      <span className="text-lg font-black text-slate-900 truncate w-full text-center mb-2 px-4">{(file as File).name}</span>
                      <span className="text-xs font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100 shadow-sm">{view}</span>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-slate-400 mb-5 group-hover:scale-110 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all duration-300 shadow-sm border border-slate-100 group-hover:shadow-md">
                        <Upload className="w-8 h-8" />
                      </div>
                      <span className="text-lg font-black text-slate-700 mb-2">{view}</span>
                      <span className="text-sm font-bold text-slate-400 group-hover:text-indigo-400 transition-colors">Yuklash uchun bosing</span>
                    </>
                  )}
                  {/* Background image preview if file exists */}
                  {file && (
                    <img 
                      src={URL.createObjectURL(file as File)} 
                      alt={view} 
                      className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-multiply"
                    />
                  )}
                </div>
              ))}
            </div>

            {error && (
              <div className="mb-8 p-5 bg-rose-50 text-rose-700 rounded-2xl flex items-start gap-4 border border-rose-200 shadow-sm relative z-10">
                <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
                <p className="text-base font-bold">{error}</p>
              </div>
            )}

            <button 
              onClick={handleUpload}
              disabled={isUploading}
              className={`w-full py-5 rounded-[1.5rem] font-black text-lg flex items-center justify-center gap-3 transition-all duration-300 relative z-10 ${
                isUploading 
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border-2 border-slate-200" 
                  : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-200/50 hover:shadow-2xl hover:shadow-indigo-300/50 hover:-translate-y-1"
              }`}
            >
              {isUploading ? (
                <>
                  <div className="w-6 h-6 border-4 border-slate-300 border-t-indigo-600 rounded-full animate-spin"></div>
                  AI Tahlil qilmoqda...
                </>
              ) : (
                <>
                  <Scan className="w-6 h-6" />
                  Tahlilni boshlash
                </>
              )}
            </button>
          </motion.div>
        )}

        {step === "questionnaire" && (
          <motion.div 
            key="questionnaire"
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 sm:p-12 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 z-0"></div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-12 relative z-10">
              <div className="w-20 h-20 rounded-[1.5rem] bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner border border-indigo-100 shrink-0">
                <FileText className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Klinik so'rovnoma</h2>
                <p className="text-slate-500 font-medium text-lg">Tahlil aniqligini oshirish uchun quyidagi savollarga javob bering</p>
              </div>
            </div>
          
          <form onSubmit={handleSubmitQuestionnaire} className="space-y-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <label className="block text-base font-black text-slate-900 mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <span className="text-sm">1</span>
                  </div>
                  Og'riq darajasi (0-10)
                </label>
                <input type="range" min="0" max="10" className="w-full accent-indigo-600 h-3 bg-slate-200 rounded-full appearance-none cursor-pointer" />
                <div className="flex justify-between text-xs font-black text-slate-400 mt-4 uppercase tracking-widest">
                  <span>Og'riq yo'q</span>
                  <span>Kuchli og'riq</span>
                </div>
              </div>
              <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <label className="block text-base font-black text-slate-900 mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <span className="text-sm">2</span>
                  </div>
                  Ertalabki qotib qolish davomiyligi
                </label>
                <select className="w-full border-2 border-slate-200 rounded-2xl px-6 py-4 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-bold text-slate-700 transition-all bg-white shadow-sm hover:border-indigo-300 cursor-pointer">
                  <option>&lt; 30 daqiqa</option>
                  <option>30 - 60 daqiqa</option>
                  <option>1 - 2 soat</option>
                  <option>&gt; 2 soat</option>
                </select>
              </div>
            </div>

            <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <label className="block text-base font-black text-slate-900 mb-8 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                  <span className="text-sm">3</span>
                </div>
                Funktsional cheklovlar
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {["Narsalarni ushlashda qiyinchilik", "Mushtni to'liq tuga olmaslik", "Yozish paytida og'riq", "Idishlarni ochishda qiyinchilik"].map((item) => (
                  <label key={item} className="flex items-center gap-5 p-5 bg-white rounded-2xl border-2 border-slate-100 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all shadow-sm group">
                    <div className="relative flex items-center justify-center shrink-0">
                      <input type="checkbox" className="peer w-6 h-6 opacity-0 absolute cursor-pointer" />
                      <div className="w-6 h-6 rounded-md border-2 border-slate-300 peer-checked:border-indigo-600 peer-checked:bg-indigo-600 transition-all flex items-center justify-center shadow-inner">
                        <CheckCircle className="w-4 h-4 text-white opacity-0 peer-checked:opacity-100" />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-900 transition-colors leading-tight">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-6">
              <button 
                type="submit" 
                className="w-full sm:w-auto py-5 px-12 rounded-[1.5rem] font-black text-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-all duration-300 shadow-xl shadow-indigo-200/50 hover:shadow-2xl hover:shadow-indigo-300/50 hover:-translate-y-1 flex items-center justify-center gap-3"
              >
                Natijalarni ko'rish
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {step === "result" && (
        <motion.div 
          key="result"
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="space-y-10"
        >
          <div className="bg-white p-8 sm:p-14 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500"></div>
            <div className="w-28 h-28 rounded-[2rem] bg-emerald-50 flex items-center justify-center text-emerald-500 mx-auto mb-10 shadow-inner border border-emerald-100 relative">
              <div className="absolute inset-0 bg-emerald-400 rounded-[2rem] blur-xl opacity-20"></div>
              <ShieldCheck className="w-14 h-14 relative z-10" />
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">Tahlil yakunlandi</h2>
            <p className="text-xl font-medium text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed">Sizning ma'lumotlaringiz va fotosuratlaringiz muvaffaqiyatli tahlil qilindi. Natijalar shifokoringizga yuborildi.</p>
            
            {analysisResult ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
                  <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-100 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
                    <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 relative z-10">Larsen Bali</div>
                    <div className="text-7xl font-black text-indigo-600 tracking-tighter relative z-10">{analysisResult.larsenScoreEstimate}</div>
                  </div>
                  <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-center hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 ${
                      analysisResult.riskClassification === 'Yuqori' ? 'bg-rose-400' : 
                      analysisResult.riskClassification === "O'rtacha" ? 'bg-amber-400' : 
                      'bg-emerald-400'
                    }`}></div>
                    <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 relative z-10">Xavf Darajasi</div>
                    <div className={`text-5xl font-black tracking-tight relative z-10 ${
                      analysisResult.riskClassification === 'Yuqori' ? 'text-rose-600' : 
                      analysisResult.riskClassification === "O'rtacha" ? 'text-amber-600' : 
                      'text-emerald-600'
                    }`}>
                      {analysisResult.riskClassification}
                    </div>
                  </div>
                </div>
                
                <div className="mt-12 text-left bg-gradient-to-br from-indigo-50/80 to-blue-50/30 p-10 rounded-[2.5rem] border border-indigo-100/50 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-200/30 rounded-full blur-3xl -mr-20 -mt-20 z-0"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-200/30 rounded-full blur-3xl -ml-20 -mb-20 z-0"></div>
                  <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest mb-6 flex items-center gap-3 relative z-10">
                    <div className="p-2.5 bg-indigo-100/80 rounded-xl">
                      <Activity className="w-5 h-5 text-indigo-600" />
                    </div>
                    AI Xulosasi
                  </h3>
                  <p className="text-indigo-950/80 leading-relaxed whitespace-pre-line font-medium text-lg relative z-10">
                    {analysisResult.analysisText || "Tahlil matni mavjud emas."}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-slate-500 font-bold bg-slate-50 rounded-[2rem] border-2 border-slate-200 border-dashed">Natijalar mavjud emas.</div>
            )}
          </div>
          
          <div className="flex justify-center pt-6">
            <button 
              onClick={() => {
                setStep("upload");
                setFiles({ "Orqa ko'rinish": null, "Kaft ko'rinishi": null, "Tugilgan musht": null, "Yon ko'rinish": null });
                setAnalysisResult(null);
              }}
              className="px-12 py-5 bg-white border-2 border-slate-200 text-slate-700 rounded-[1.5rem] font-black text-lg hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 transition-all shadow-sm hover:shadow-xl hover:-translate-y-1 flex items-center gap-3"
            >
              Yangi tahlil boshlash
            </button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
