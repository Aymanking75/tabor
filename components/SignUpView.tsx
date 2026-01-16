
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Phone, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import Logo from './Logo';

interface SignUpViewProps {
  onSignUp: (name: string, phone: string) => void;
  onNavigateToLogin: () => void;
}

const SignUpView: React.FC<SignUpViewProps> = ({ onSignUp, onNavigateToLogin }) => {
  const { i18n } = useTranslation();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const isAr = i18n.language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && phone && password) {
      onSignUp(name, phone);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white px-8 py-12 animate-in slide-in-from-right-10 duration-700">
      <div className="mb-10 flex justify-center">
        <Logo size="md" />
      </div>

      <div className="mb-8">
        <h2 className="text-3xl font-black text-gray-900 mb-2">{isAr ? 'إنشاء حساب جديد' : 'Create Account'}</h2>
        <p className="text-gray-500 font-bold">{isAr ? 'انضم لآلاف المستخدمين ووفر وقتك اليوم' : 'Join thousands of users and save your time'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'الاسم الكامل' : 'Full Name'}</label>
          <div className="relative">
            <User className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={20} />
            <input 
              required
              type="text" 
              placeholder={isAr ? "خالد الجزائري" : "John Doe"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-emerald-50 focus:border-[#10B981] outline-none transition-all`}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'رقم الهاتف' : 'Phone Number'}</label>
          <div className="relative">
            <Phone className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={20} />
            <input 
              required
              type="tel" 
              placeholder="+213 000 000 000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 focus:border-[#2563EB] outline-none transition-all`}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'كلمة المرور' : 'Password'}</label>
          <div className="relative">
            <Lock className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={20} />
            <input 
              required
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-orange-50 focus:border-[#F97316] outline-none transition-all`}
            />
          </div>
        </div>

        <div className="p-4 bg-emerald-50 rounded-2xl flex items-start gap-3 border border-emerald-100">
           <ShieldCheck size={18} className="text-emerald-600 mt-1 shrink-0" />
           <p className="text-[10px] font-bold text-emerald-800 leading-relaxed">
             {isAr ? 'بياناتك مشفرة ومحمية بالكامل وفق معايير الخصوصية.' : 'Your data is encrypted and fully protected according to privacy standards.'}
           </p>
        </div>

        <button 
          type="submit"
          className="w-full py-5 tabor-green-gradient text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-100 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all"
        >
          <span>{isAr ? 'إنشاء الحساب' : 'Create Account'}</span>
          <ArrowRight className={isAr ? 'rotate-180' : ''} />
        </button>
      </form>

      <p className="mt-8 text-center text-xs font-bold text-gray-400">
        {isAr ? 'لديك حساب بالفعل؟' : "Already have an account?"} <button onClick={onNavigateToLogin} className="text-[#2563EB] font-black underline ml-1">{isAr ? 'دخول' : 'Login'}</button>
      </p>
    </div>
  );
};

export default SignUpView;
