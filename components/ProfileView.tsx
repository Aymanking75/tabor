
import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { User as UserIcon, ShieldCheck, Building2, LogOut, Edit3, Check, X, Camera, Crown, ArrowUpRight, ChevronRight, Sparkles, Trash2 } from 'lucide-react';
import { User } from '../types';

interface ProfileViewProps {
  user: User;
  isAdminMode: boolean;
  onUpdateUser: (updatedUser: User) => void;
  onToggleAdmin: () => void;
  onRegisterPartner: () => void;
  onManageSubscription: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ 
  user, 
  isAdminMode, 
  onUpdateUser, 
  onToggleAdmin, 
  onRegisterPartner,
  onManageSubscription
}) => {
  const { t, i18n } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: user.name,
    phone: user.phone,
    photoURL: user.photoURL || ''
  });

  const isAr = i18n.language === 'ar';

  const handleSave = () => {
    onUpdateUser({
      ...user,
      name: formData.name,
      phone: formData.phone,
      photoURL: formData.photoURL
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({ 
      name: user.name, 
      phone: user.phone,
      photoURL: user.photoURL || ''
    });
    setIsEditing(false);
  };

  const handleImageClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // التحقق من حجم الملف (اختياري - مثلاً أقل من 2 ميجابايت)
      if (file.size > 2 * 1024 * 1024) {
        alert(isAr ? 'حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 2 ميجابايت.' : 'Image size is too large. Please choose an image under 2MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoURL: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData(prev => ({ ...prev, photoURL: '' }));
  };

  // استخدام صورة DiceBear كبديل افتراضي (Placeholder) في حال عدم وجود صورة مرفوعة
  const avatarSrc = formData.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`;

  return (
    <div className="py-10 space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-[2.5rem] card-shadow border border-gray-50 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none"></div>
        
        <div className="relative mb-6 flex flex-col items-center">
          <div 
            onClick={handleImageClick}
            className={`w-28 h-28 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 border-4 border-white shadow-lg overflow-hidden relative group ${isEditing ? 'cursor-pointer' : ''}`}
          >
             <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
             {isEditing && (
               <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white backdrop-blur-[1px] transition-opacity">
                 <Camera size={24} className="mb-1" />
                 <span className="text-[8px] font-black uppercase tracking-widest">{isAr ? 'تغيير' : 'Change'}</span>
               </div>
             )}
          </div>
          
          {isEditing && formData.photoURL && (
            <button 
              onClick={handleRemovePhoto}
              className="mt-3 flex items-center gap-1.5 text-red-500 font-black text-[10px] uppercase tracking-widest hover:text-red-600 transition-colors"
            >
              <Trash2 size={12} />
              {isAr ? 'إزالة الصورة' : 'Remove Photo'}
            </button>
          )}

          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          
          <div className="absolute bottom-0 right-1/2 translate-x-14 translate-y-1 inline-block p-1.5 bg-amber-500 rounded-xl border-2 border-white text-white shadow-md z-10">
            <ShieldCheck size={16} fill="currentColor" />
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
            <div className="space-y-1 text-right">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('nameLabel')}</label>
              <input 
                type="text" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#10B981]/10 focus:border-[#10B981] outline-none font-bold text-gray-800 transition-all" 
              />
            </div>
            <div className="space-y-1 text-right">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('phoneLabel')}</label>
              <input 
                type="text" 
                value={formData.phone} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#10B981]/10 focus:border-[#10B981] outline-none font-bold text-gray-800 transition-all" 
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button 
                onClick={handleSave} 
                className="flex-1 py-3 tabor-green-gradient text-white rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-100 active:scale-95 transition-transform"
              >
                <Check size={16} />
                {t('saveChanges')}
              </button>
              <button 
                onClick={handleCancel} 
                className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-xl font-black text-xs flex items-center justify-center gap-2 hover:bg-gray-200 active:scale-95 transition-transform"
              >
                <X size={16} />
                {t('cancel')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
            <div>
              <h3 className="text-2xl font-black text-gray-900">{user.name}</h3>
              <p className="text-gray-500 font-bold">{user.phone}</p>
            </div>
            
            {user.is_vip ? (
              <button 
                onClick={onManageSubscription}
                className="w-full mt-2 py-5 px-6 bg-gray-900 rounded-[2.25rem] text-white flex items-center justify-between shadow-xl shadow-gray-200 hover:scale-[1.02] transition-transform active:scale-95 group border border-gray-800"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                    <Crown size={24} fill="currentColor" />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">
                      {isAr ? 'عضوية نشطة' : 'ACTIVE MEMBERSHIP'}
                    </p>
                    <p className="text-base font-black italic tracking-tight">VIP PRO GOLD</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'إدارة' : 'MANAGE'}</span>
                  <ChevronRight size={18} className={`text-amber-500 group-hover:translate-x-1 transition-transform ${isAr ? 'rotate-180' : ''}`} />
                </div>
              </button>
            ) : (
              <button 
                onClick={onManageSubscription}
                className="w-full mt-2 py-5 px-6 tabor-blue-gradient text-white flex items-center justify-between shadow-xl shadow-blue-200 hover:scale-[1.02] transition-transform active:scale-95 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
                    <Sparkles size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-200">
                      {isAr ? 'وفر وقتك' : 'SAVE YOUR TIME'}
                    </p>
                    <p className="text-base font-black italic tracking-tight">{isAr ? 'ترقية لـ VIP PRO' : 'UPGRADE TO PRO'}</p>
                  </div>
                </div>
                <ChevronRight size={18} className={`text-white group-hover:translate-x-1 transition-transform ${isAr ? 'rotate-180' : ''}`} />
              </button>
            )}

            <div className="pt-2">
              <button onClick={() => setIsEditing(true)} className="inline-flex items-center gap-2 text-gray-400 font-black text-xs uppercase tracking-widest hover:text-blue-600 transition-colors">
                <Edit3 size={14} />
                {t('editProfile')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <button 
          onClick={onToggleAdmin}
          className={`w-full p-6 rounded-[2.25rem] flex items-center justify-between transition-all card-shadow border ${isAdminMode ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white border-gray-100 text-gray-700 hover:border-[#2563EB]'}`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${isAdminMode ? 'bg-white/20' : 'bg-blue-50 text-[#2563EB]'}`}>
              <ShieldCheck size={22} />
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-0.5">{isAr ? 'وضع الوصول' : 'ACCESS MODE'}</p>
              <span className="font-black text-sm">{isAdminMode ? (isAr ? 'لوحة المسؤول' : 'Admin Panel') : (isAr ? 'لوحة المستخدم' : 'User View')}</span>
            </div>
          </div>
          <div className={`w-12 h-6 rounded-full relative transition-colors ${isAdminMode ? 'bg-white/30' : 'bg-gray-200'}`}>
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${isAdminMode ? (isAr ? 'left-1' : 'right-1') : (isAr ? 'right-1' : 'left-1')}`}></div>
          </div>
        </button>

        <button 
          onClick={onRegisterPartner}
          className="w-full p-6 bg-white border border-gray-100 rounded-[2.25rem] flex items-center gap-4 text-[#10B981] font-black hover:bg-emerald-50 hover:border-[#10B981] transition-all card-shadow group"
        >
          <div className="p-3 bg-emerald-50 rounded-2xl group-hover:scale-110 transition-transform">
            <Building2 size={22} />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-0.5">{isAr ? 'للأعمال' : 'FOR BUSINESS'}</p>
            <span className="text-sm">{isAr ? 'تسجيل كمؤسسة شريكة' : 'Register as Partner'}</span>
          </div>
        </button>

        <button className="w-full p-6 bg-white border border-gray-100 rounded-[2.25rem] flex items-center gap-4 text-red-500 font-black hover:bg-red-50 transition-all card-shadow group">
          <div className="p-3 bg-red-50 rounded-2xl group-hover:scale-110 transition-transform">
            <LogOut size={22} />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-0.5">{isAr ? 'جلسة العمل' : 'SESSION'}</p>
            <span className="text-sm">{isAr ? 'تسجيل الخروج' : 'Log Out'}</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default ProfileView;
