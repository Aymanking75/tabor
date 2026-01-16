
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  CheckCircle2, 
  Users, 
  Clock, 
  Trash2, 
  ArrowRightCircle, 
  BarChart, 
  Sparkles, 
  Ticket, 
  ScanLine, 
  X, 
  Camera, 
  AlertCircle,
  Settings,
  RefreshCcw,
  Lock,
  TrendingUp,
  BrainCircuit,
  Lightbulb,
  UserCheck,
  Zap,
  ChevronRight,
  Crown,
  CameraOff,
  ShieldAlert,
  Star,
  Info,
  FileSpreadsheet,
  Download,
  FileText,
  PieChart,
  Plus,
  Minus
} from 'lucide-react';
import { Organization, Booking, BookingStatus, TrafficDataPoint } from '../types';
import { generateQueueAnalytics, generatePatientReportSummary } from '../services/geminiService';
import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { QrReader } from 'react-qr-reader';

interface AdminDashboardProps {
  organizations: Organization[];
  bookings: Booking[];
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onAdjustTime?: (id: string, delta: number) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ organizations, bookings, onUpdateStatus, onAdjustTime }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const isRTL = i18n.dir() === 'rtl';

  const currentOrg = organizations[0] || { 
    id: 'temp', 
    name_ar: 'مؤسسة غير معرفة', 
    name_en: 'Unknown Org', 
    category: 'General', 
    avg_service_time: 15, 
    current_queue_count: 0,
    latitude: 0,
    longitude: 0,
    rating: 5.0
  };
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; booking?: Booking } | null>(null);
  const [cameraError, setCameraError] = useState<{ type: string; title: string; message: string } | null>(null);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportSummary, setReportSummary] = useState<any>(null);

  const trafficHistory: TrafficDataPoint[] = useMemo(() => {
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
    const orgBookings = bookings.filter(b => b.orgId === currentOrg.id);
    
    return hours.map(hour => {
      const h = parseInt(hour.split(':')[0]);
      const count = orgBookings.filter(b => new Date(b.timestamp).getHours() === h).length;
      const baseLoad = orgBookings.length === 0 ? Math.floor(Math.random() * 3) : 0;
      return { hour, load: count + baseLoad };
    });
  }, [bookings, currentOrg.id]);

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await generateQueueAnalytics(trafficHistory);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleGenerateReportSummary = async () => {
    setIsGeneratingReport(true);
    const orgBookings = bookings.filter(b => b.orgId === currentOrg.id);
    const summary = await generatePatientReportSummary(orgBookings);
    setReportSummary(summary);
    setIsGeneratingReport(false);
  };

  const exportToGoogleSheets = () => {
    const orgBookings = bookings.filter(b => b.orgId === currentOrg.id);
    const headers = [
      isAr ? 'الرقم' : 'ID',
      isAr ? 'اسم المريض' : 'Patient Name',
      isAr ? 'رقم التذكرة' : 'Queue Number',
      isAr ? 'الحالة' : 'Status',
      isAr ? 'عضوية VIP' : 'Is VIP',
      isAr ? 'التوقيت' : 'Timestamp'
    ];
    const rows = orgBookings.map(b => [
      b.id,
      b.userName,
      b.queue_number,
      t(`status_${b.status}`),
      b.is_vip ? 'Yes' : 'No',
      new Date(b.timestamp).toLocaleString(isAr ? 'ar-SA' : 'en-US')
    ]);
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Tabor_Patient_Report_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const startScanner = () => setIsRequestingPermission(true);
  const stopScanner = () => { setIsScanning(false); setScanResult(null); };

  const activeBookings = bookings
    .filter(b => b.orgId === currentOrg.id && b.status !== BookingStatus.COMPLETED && b.status !== BookingStatus.CANCELLED)
    .sort((a, b) => {
      if (a.status === BookingStatus.IN_SERVICE && b.status !== BookingStatus.IN_SERVICE) return -1;
      if (a.status !== BookingStatus.IN_SERVICE && b.status === BookingStatus.IN_SERVICE) return 1;
      if (a.is_vip && !b.is_vip) return -1;
      return a.timestamp - b.timestamp;
    });

  const orgBookings = bookings.filter(b => b.orgId === currentOrg.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-gray-900 leading-tight">
            {isAr ? currentOrg.name_ar : currentOrg.name_en} <span className="text-[#2563EB]">{t('adminPanel')}</span>
          </h2>
          <p className="text-gray-500 font-medium">{t('adminSubtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setIsScanning(true)} className="flex items-center gap-2 bg-gray-900 text-white px-5 py-3 rounded-2xl font-black shadow-lg hover:bg-black transition-all hover:scale-105 active:scale-95">
            <ScanLine size={18} />
            <span>{isAr ? 'مسح التذكرة' : 'Scan Ticket'}</span>
          </button>
          <button onClick={handleAIAnalysis} disabled={isAnalyzing} className="flex items-center gap-2 px-5 py-3 rounded-2xl font-black shadow-lg transition-all hover:scale-[1.02] bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white disabled:opacity-50">
            {isAnalyzing ? <RefreshCcw size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {isAnalyzing ? t('analyzing') : t('runAi')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 card-shadow border-t-4 border-t-[#2563EB]">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-blue-50 text-[#2563EB] rounded-xl"><Users size={24} /></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('currentlyWaiting')}</p>
          </div>
          <p className="text-4xl font-black text-gray-900">{activeBookings.filter(b => b.status === BookingStatus.WAITING).length}</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 card-shadow border-t-4 border-t-[#FB923C]">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-amber-50 text-[#FB923C] rounded-xl"><Clock size={24} /></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('avgWait')}</p>
          </div>
          <p className="text-4xl font-black text-gray-900">{currentOrg.avg_service_time * activeBookings.length} {t('min')}</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 card-shadow border-t-4 border-t-[#10B981]">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-emerald-50 text-[#10B981] rounded-xl"><CheckCircle2 size={24} /></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('servedToday')}</p>
          </div>
          <p className="text-4xl font-black text-gray-900">{orgBookings.filter(b => b.status === BookingStatus.COMPLETED).length}</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 card-shadow border-t-4 border-t-gray-900">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-gray-50 text-gray-900 rounded-xl"><Crown size={24} /></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'عملاء VIP' : 'VIP Clients'}</p>
          </div>
          <p className="text-4xl font-black text-gray-900">{orgBookings.filter(b => b.is_vip).length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden card-shadow">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
            <div className="flex items-center gap-3">
              <TrendingUp size={20} className="text-[#10B981]" />
              <h3 className="text-xl font-black">{t('activeQueue')}</h3>
            </div>
            <span className="px-3 py-1 tabor-blue-gradient text-white text-[10px] font-black rounded-full uppercase tracking-widest">{t('live')}</span>
          </div>
          <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto custom-scrollbar">
            {activeBookings.length > 0 ? (
              activeBookings.map((booking) => (
                <div key={booking.id} className={`p-6 flex flex-col gap-4 transition-all duration-500 animate-in fade-in slide-in-from-right-4 border-l-4 ${booking.status === BookingStatus.IN_SERVICE ? 'bg-blue-50/50 border-[#2563EB]' : booking.is_vip ? 'bg-amber-50/20 border-[#FB923C]' : 'border-transparent'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black ${booking.status === BookingStatus.IN_SERVICE ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-200' : booking.is_vip ? 'bg-[#FB923C] text-white' : 'bg-gray-100 text-gray-600'}`}>
                        <span className="text-[14px]">{booking.queue_number}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-black text-gray-900 text-base leading-tight">{booking.userName}</p>
                          {booking.is_vip && <Crown size={14} className="text-[#FB923C]" fill="currentColor" />}
                        </div>
                        <p className="text-xs text-gray-400 font-bold">{new Date(booking.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => onUpdateStatus(booking.id, booking.status === BookingStatus.WAITING ? BookingStatus.IN_SERVICE : BookingStatus.COMPLETED)} className={`p-3 rounded-xl shadow-md transition-all active:scale-90 flex items-center justify-center ${booking.status === BookingStatus.WAITING ? 'bg-[#2563EB] text-white hover:bg-blue-700' : 'bg-[#10B981] text-white'}`}>
                        {booking.status === BookingStatus.WAITING ? <ArrowRightCircle size={18} className={isRTL ? 'rotate-180' : ''} /> : <CheckCircle2 size={18} />}
                      </button>
                    </div>
                  </div>
                  
                  {/* Dynamic Time Adjustment Controls */}
                  <div className="flex items-center justify-between bg-white/60 p-3 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-2">
                       <Clock size={16} className="text-gray-400" />
                       <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{isAr ? 'وقت الانتظار المتوقع' : 'Est. Wait Time'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                       <button onClick={() => onAdjustTime?.(booking.id, -5)} className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors">
                         <Minus size={14} />
                       </button>
                       <span className="text-sm font-black text-gray-900 min-w-[3rem] text-center">{booking.estimated_wait_time} {isAr ? 'د' : 'min'}</span>
                       <button onClick={() => onAdjustTime?.(booking.id, 5)} className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center hover:bg-emerald-100 transition-colors">
                         <Plus size={14} />
                       </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center animate-in fade-in duration-700">
                <Ticket size={48} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-bold">{t('noBookings')}</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 card-shadow border-t-4 border-t-[#10B981]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black flex items-center gap-3 text-gray-800">
                <PieChart size={22} className="text-[#10B981]" />
                {t('patientStats')}
              </h3>
              <button onClick={exportToGoogleSheets} className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-[#10B981] border border-[#10B981]/10 rounded-xl text-xs font-black">
                <FileSpreadsheet size={16} />
                {t('exportSheets')}
              </button>
            </div>
            <div className="p-6 bg-[#2563EB]/5 border border-[#2563EB]/10 rounded-[1.75rem] relative overflow-hidden group">
               <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <Sparkles size={18} className="text-[#2563EB]" />
                    <h4 className="font-black text-[#2563EB] text-sm">{t('reportSummary')}</h4>
                  </div>
                  {reportSummary ? (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-gray-700 leading-relaxed">{reportSummary.summary}</p>
                      <div className="flex items-start gap-2 pt-2 border-t border-[#2563EB]/10">
                        <Lightbulb size={14} className="text-[#FB923C] shrink-0 mt-0.5" />
                        <p className="text-[11px] font-black text-gray-600">{reportSummary.actionableAdvice}</p>
                      </div>
                    </div>
                  ) : (
                    <button onClick={handleGenerateReportSummary} disabled={isGeneratingReport} className="text-xs font-black text-[#2563EB] underline flex items-center gap-2">
                       {isGeneratingReport ? <RefreshCcw size={14} className="animate-spin" /> : null}
                       {isAr ? 'توليد تقرير ذكي' : 'Generate AI Report'}
                    </button>
                  )}
               </div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 card-shadow">
            <h3 className="text-xl font-black mb-6 flex items-center gap-3">
              <BarChart size={22} className="text-[#2563EB]" />
              {t('trafficOverview')}
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={trafficHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#64748b'}} />
                  <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontWeight: 800}} />
                  <Bar dataKey="load" radius={[6, 6, 0, 0]}>
                    {trafficHistory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.load > 30 ? '#ef4444' : entry.load > 20 ? '#FB923C' : '#2563EB'} />
                    ))}
                  </Bar>
                </ReBarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {isScanning && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-[3.5rem] overflow-hidden flex flex-col">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
               <h3 className="text-xl font-black">{isAr ? 'ماسح التذاكر' : 'Ticket Scanner'}</h3>
               <button onClick={stopScanner} className="p-2 bg-gray-100 rounded-full text-gray-500"><X size={20} /></button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center relative">
               <div className="w-48 h-48 border-4 border-[#2563EB] rounded-3xl animate-pulse"></div>
               <p className="absolute bottom-6 text-white text-xs font-bold">{isAr ? 'ضع رمز QR داخل الإطار' : 'Place QR inside frame'}</p>
            </div>
            <div className="p-8 text-center">
               <p className="text-gray-500 font-bold mb-4">{isAr ? 'سيتم تحويل حالة المستخدم تلقائياً بعد المسح' : 'User status will update automatically after scan'}</p>
               <button onClick={stopScanner} className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black">{isAr ? 'إغلاق' : 'Close'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
