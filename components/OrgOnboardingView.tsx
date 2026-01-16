
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, MapPin, Clock, ArrowRight, CheckCircle2, X, Info, Loader2, Star } from 'lucide-react';
import { Organization } from '../types';

interface OrgOnboardingViewProps {
  onComplete: (org: Organization) => void;
  onCancel: () => void;
}

const OrgOnboardingView: React.FC<OrgOnboardingViewProps> = ({ onComplete, onCancel }) => {
  const { i18n } = useTranslation();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nameAr: '',
    nameEn: '',
    category: 'Finance',
    avgServiceTime: 15,
    rating: 4.5,
    lat: 36.7538,
    lng: 3.0588
  });

  const isAr = i18n.language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      const newOrg: Organization = {
        id: `org-${Date.now()}`,
        name_ar: formData.nameAr,
        name_en: formData.nameEn,
        category: formData.category,
        avg_service_time: formData.avgServiceTime,
        current_queue_count: 0,
        latitude: formData.lat,
        longitude: formData.lng,
        rating: formData.rating
      };
      onComplete(newOrg);
    }, 1000);
  };

  const categories = [
    { id: 'Finance', label: isAr ? 'مالية' : 'Finance' },
    { id: 'Healthcare', label: isAr ? 'رعاية صحية' : 'Healthcare' },
    { id: 'Services', label: isAr ? 'خدمات عامة' : 'Services' },
    { id: 'Telecom', label: isAr ? 'اتصالات' : 'Telecom' },
    { id: 'Government', label: isAr ? 'حكومي' : 'Government' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3">
        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
          <Info size={18} />
        </div>
        <p className="text-xs font-bold text-emerald-800 leading-relaxed">
          {isAr 
            ? 'مرحباً بك في طابور للأعمال. سجل مؤسستك الآن لتبدأ في إدارة طوابير الانتظار بذكاء وتمنح عملاءك تجربة مريحة.' 
            : 'Welcome to Tabor for Business. Register your institution now to start managing queues intelligently and provide a seamless experience.'}
        </p>
      </div>

      <div className="bg-white rounded-[2.5rem] card-shadow border border-gray-50 overflow-hidden relative">
        {isSubmitting && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <Loader2 size={48} className="text-emerald-600 animate-spin mb-4" />
            <p className="font-black text-gray-900">{isAr ? 'جاري تهيئة مؤسستك...' : 'Initializing your institution...'}</p>
          </div>
        )}

        <div className="h-1.5 w-full bg-gray-100 flex">
          <div className={`h-full bg-emerald-500 transition-all duration-500 ${step === 1 ? 'w-1/2' : 'w-full'}`}></div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {step === 1 ? (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="space-y-4">
                <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                  <Building2 size={20} className="text-emerald-500" />
                  {isAr ? 'معلومات المؤسسة' : 'Institution Info'}
                </h3>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'الاسم بالعربية' : 'Name (Arabic)'}</label>
                  <input 
                    required
                    type="text" 
                    value={formData.nameAr}
                    onChange={(e) => setFormData({...formData, nameAr: e.target.value})}
                    placeholder="مثال: بنك الجزائر"
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-50 outline-none font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'الاسم بالإنجليزية' : 'Name (English)'}</label>
                  <input 
                    required
                    type="text" 
                    value={formData.nameEn}
                    onChange={(e) => setFormData({...formData, nameEn: e.target.value})}
                    placeholder="Example: Bank of Algeria"
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-50 outline-none font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'التصنيف' : 'Category'}</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-50 outline-none font-bold appearance-none"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button 
                type="button" 
                onClick={() => setStep(2)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95 shadow-lg"
              >
                <span>{isAr ? 'التالي' : 'Next'}</span>
                <ArrowRight size={18} className={isAr ? 'rotate-180' : ''} />
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
              <div className="space-y-4">
                <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                  <MapPin size={20} className="text-emerald-500" />
                  {isAr ? 'الموقع والكفاءة' : 'Location & Efficiency'}
                </h3>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'متوسط وقت الخدمة (دقائق)' : 'Avg. Service Time (mins)'}</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="5" 
                      max="60" 
                      step="5"
                      value={formData.avgServiceTime}
                      onChange={(e) => setFormData({...formData, avgServiceTime: parseInt(e.target.value)})}
                      className="flex-1 h-2 bg-gray-100 rounded-full appearance-none cursor-pointer accent-emerald-500"
                    />
                    <span className="w-12 text-center font-black text-emerald-600">{formData.avgServiceTime}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    {isAr ? 'التقييم الحالي' : 'Current Rating'}
                    <Star size={12} className="text-amber-500" fill="currentColor" />
                  </label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="1.0" 
                      max="5.0" 
                      step="0.1"
                      value={formData.rating}
                      onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value)})}
                      className="flex-1 h-2 bg-gray-100 rounded-full appearance-none cursor-pointer accent-amber-500"
                    />
                    <span className="w-12 text-center font-black text-amber-600">{formData.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'خط العرض' : 'Latitude'}</label>
                    <input 
                      type="number" step="any"
                      value={formData.lat}
                      onChange={(e) => setFormData({...formData, lat: parseFloat(e.target.value)})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-50 outline-none font-bold text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'خط الطول' : 'Longitude'}</label>
                    <input 
                      type="number" step="any"
                      value={formData.lng}
                      onChange={(e) => setFormData({...formData, lng: parseFloat(e.target.value)})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-50 outline-none font-bold text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  disabled={isSubmitting}
                  onClick={() => setStep(1)}
                  className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black hover:bg-gray-200 transition-all"
                >
                  {isAr ? 'السابق' : 'Back'}
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all active:scale-95 shadow-xl shadow-emerald-100 disabled:opacity-50"
                >
                  <CheckCircle2 size={18} />
                  <span>{isAr ? 'إتمام التسجيل' : 'Finish Registration'}</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      <button 
        onClick={onCancel}
        disabled={isSubmitting}
        className="w-full py-4 text-gray-400 font-black flex items-center justify-center gap-2 hover:text-gray-600 transition-all"
      >
        <X size={16} />
        {isAr ? 'إلغاء العملية' : 'Cancel Process'}
      </button>
    </div>
  );
};

export default OrgOnboardingView;
