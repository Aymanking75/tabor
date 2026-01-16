
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Crown, 
  Zap, 
  CreditCard, 
  ChevronLeft, 
  CheckCircle2, 
  Star, 
  ShieldCheck, 
  Sparkles,
  ArrowUpRight,
  Clock,
  Gem,
  Check,
  CreditCard as CardIcon,
  Download,
  ReceiptText,
  ToggleLeft,
  ToggleRight,
  ArrowRightCircle,
  Info,
  X as CloseIcon,
  TrendingUp,
  AlertCircle,
  Clock3,
  CalendarDays,
  User as UserIcon,
  Lock
} from 'lucide-react';
import { User, PaymentRecord } from '../types';

interface VIPDashboardProps {
  user: User;
  onBack: () => void;
  onUpgrade: (plan: 'monthly' | 'annual') => void;
}

const MOCK_PAYMENTS: PaymentRecord[] = [
  { id: 'pay_102', date: Date.now() - 2592000000, amount: 9.99, plan: 'Monthly Pro Plan', status: 'paid' },
  { id: 'pay_101', date: Date.now() - 5184000000, amount: 9.99, plan: 'Monthly Pro Plan', status: 'paid' },
  { id: 'pay_100', date: Date.now() - 7776000000, amount: 9.99, plan: 'Monthly Pro Plan', status: 'failed' },
];

const VIPDashboard: React.FC<VIPDashboardProps> = ({ user, onBack, onUpgrade }) => {
  const { i18n, t } = useTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'annual'>(user.vip_plan || 'annual');
  const [isProcessing, setIsProcessing] = useState(false);
  const [autoRenew, setAutoRenew] = useState(true);
  
  // Payment Form State
  const [paymentData, setPaymentData] = useState({
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: ''
  });

  const isAr = i18n.language === 'ar';

  const comparison = [
    { 
      feature: isAr ? 'أولوية الطابور' : 'Queue Priority', 
      standard: '1x', 
      pro: isAr ? '2x (أولوية)' : '2x (Priority)',
      icon: <TrendingUp size={18} />,
      isHighlight: false
    },
    { 
      feature: isAr ? 'رسوم الحجز' : 'Booking Fees', 
      standard: '$0.50', 
      pro: isAr ? 'مجاني' : 'FREE',
      icon: <CreditCard size={18} />,
      isHighlight: true
    },
    { 
      feature: isAr ? 'تحليل المواعيد بالذكاء الاصطناعي' : 'AI Appointment Insights', 
      standard: '❌', 
      pro: '✅',
      icon: <Sparkles size={18} />,
      isHighlight: false
    },
    { 
      feature: isAr ? 'دعم فني VIP' : 'VIP Support', 
      standard: '❌', 
      pro: '✅',
      icon: <ShieldCheck size={18} />,
      isHighlight: false
    },
  ];

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString(isAr ? 'ar-SA' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusConfig = (status: PaymentRecord['status']) => {
    switch (status) {
      case 'paid':
        return { 
          label: isAr ? 'تم الدفع' : 'Paid', 
          classes: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          icon: <CheckCircle2 size={12} />
        };
      case 'pending':
        return { 
          label: isAr ? 'قيد الانتظار' : 'Pending', 
          classes: 'bg-amber-50 text-amber-600 border-amber-100',
          icon: <Clock3 size={12} />
        };
      case 'failed':
        return { 
          label: isAr ? 'فشل الدفع' : 'Failed', 
          classes: 'bg-red-50 text-red-600 border-red-100',
          icon: <AlertCircle size={12} />
        };
      default:
        return { label: status, classes: 'bg-gray-50 text-gray-500 border-gray-100', icon: null };
    }
  };

  const handlePayAndUpgrade = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // Simulate API delay
    setTimeout(() => {
      onUpgrade(selectedPeriod);
      setIsProcessing(false);
    }, 2000);
  };

  const isFormValid = paymentData.cardholderName && paymentData.cardNumber.length >= 12 && paymentData.expiry && paymentData.cvv.length >= 3;

  return (
    <div className="space-y-8 animate-in slide-in-from-right-10 duration-500 pb-20">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 hover:bg-gray-50 transition-all active:scale-90"
          >
            <ChevronLeft size={20} className={isAr ? '' : 'rotate-180'} />
          </button>
          <div className={isAr ? 'text-right' : 'text-left'}>
            <h2 className="text-2xl font-black text-gray-900 leading-tight">{isAr ? 'إدارة الاشتراك' : 'Subscription'}</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">{isAr ? 'حساب طابور الذهبي' : 'Tabor Gold Membership'}</p>
          </div>
        </div>
        {user.is_vip && (
           <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center animate-pulse shadow-inner">
             <Crown size={20} fill="currentColor" />
           </div>
        )}
      </div>

      {/* Hero Membership Card */}
      <section className={`relative overflow-hidden rounded-[2.5rem] p-8 text-white shadow-2xl transition-all duration-700 ${user.is_vip ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-600 to-indigo-800'}`}>
        <div className={`absolute top-0 right-0 w-64 h-64 rounded-full -mr-20 -mt-20 blur-3xl opacity-30 ${user.is_vip ? 'bg-amber-400' : 'bg-white'}`}></div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-12">
            <div className={isAr ? 'text-right' : 'text-left'}>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] opacity-70 mb-1">{isAr ? 'عضوية طابور' : 'TABOR MEMBERSHIP'}</p>
              <h3 className="text-3xl font-black tracking-tighter italic">
                {user.is_vip ? 'VIP PRO GOLD' : 'STANDARD TIER'}
              </h3>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <Gem size={24} className={user.is_vip ? 'text-amber-400' : 'text-white'} />
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div className={isAr ? 'text-right' : 'text-left'}>
              <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">{isAr ? 'تاريخ التجديد' : 'NEXT BILLING'}</p>
              <p className="text-lg font-black">
                {user.is_vip ? formatDate(user.vip_expiry || Date.now()) : (isAr ? 'غير مشترك' : 'Not Subscribed')}
              </p>
            </div>
            <div className="text-right">
               <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">{isAr ? 'طريقة الدفع' : 'PAYMENT'}</p>
               <div className="flex items-center gap-2">
                 <CardIcon size={14} className="opacity-70" />
                 <span className="text-sm font-bold">•••• 4242</span>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Plan Selection Section */}
      <section className="bg-white p-8 rounded-[2.5rem] card-shadow border border-gray-50">
        <div className="flex items-center justify-between mb-8">
          <div className={isAr ? 'text-right' : 'text-left'}>
            <h3 className="text-lg font-black text-gray-900">{isAr ? 'اختر باقة الترقية' : 'Upgrade Plan'}</h3>
            <p className="text-xs font-bold text-gray-400">{isAr ? 'خطط مرنة تناسب احتياجاتك' : 'Flexible plans for your needs'}</p>
          </div>
          <div className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100 flex items-center gap-1.5">
            <Sparkles size={12} />
            {isAr ? 'مميز' : 'PREMIUM'}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {[
            { id: 'monthly', price: '9.99', label: isAr ? 'خطة شهرية' : 'Monthly Pro Plan', period: isAr ? '/ شهر' : '/ mo' },
            { id: 'annual', price: '89.99', label: isAr ? 'خطة سنوية' : 'Annual Pro Plan', period: isAr ? '/ سنة' : '/ yr', badge: isAr ? 'توفير 25%' : 'SAVE 25%' }
          ].map((plan) => (
            <button
              key={plan.id}
              onClick={() => setSelectedPeriod(plan.id as any)}
              className={`p-6 rounded-3xl border-2 flex items-center justify-between transition-all group ${
                selectedPeriod === plan.id 
                  ? 'border-blue-600 bg-blue-50/20' 
                  : 'border-gray-50 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                  selectedPeriod === plan.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-300'
                }`}>
                  {selectedPeriod === plan.id ? <Check size={24} strokeWidth={3} /> : <div className="w-4 h-4 rounded-full border-2 border-current"></div>}
                </div>
                <div className={isAr ? 'text-right' : 'text-left'}>
                  <h4 className={`text-sm font-black ${selectedPeriod === plan.id ? 'text-blue-600' : 'text-gray-900'}`}>{plan.label}</h4>
                  {plan.badge && <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{plan.badge}</span>}
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-gray-900">${plan.price}</span>
                <span className="text-[10px] font-bold text-gray-400 block">{plan.period}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* NEW Payment Form Section */}
      {!user.is_vip && (
        <section className="bg-white p-8 rounded-[2.5rem] card-shadow border border-gray-50 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gray-900 text-white rounded-2xl">
              <CreditCard size={20} />
            </div>
            <div className={isAr ? 'text-right' : 'text-left'}>
              <h3 className="text-lg font-black text-gray-900">{isAr ? 'بيانات الدفع' : 'Payment Details'}</h3>
              <p className="text-xs font-bold text-gray-400">{isAr ? 'معالجة آمنة ومشفرة بالكامل' : 'Secure and fully encrypted processing'}</p>
            </div>
          </div>

          <form onSubmit={handlePayAndUpgrade} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'اسم حامل البطاقة' : 'Cardholder Name'}</label>
              <div className="relative">
                <UserIcon className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={18} />
                <input 
                  required
                  type="text" 
                  value={paymentData.cardholderName}
                  onChange={(e) => setPaymentData({...paymentData, cardholderName: e.target.value})}
                  placeholder={isAr ? "الاسم كما هو على البطاقة" : "Name on Card"}
                  className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'رقم البطاقة' : 'Card Number'}</label>
              <div className="relative">
                <CardIcon className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={18} />
                <input 
                  required
                  type="text" 
                  maxLength={16}
                  value={paymentData.cardNumber}
                  onChange={(e) => setPaymentData({...paymentData, cardNumber: e.target.value.replace(/\D/g, '')})}
                  placeholder="0000 0000 0000 0000"
                  className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'تاريخ الانتهاء' : 'Expiry Date'}</label>
                <div className="relative">
                  <CalendarDays className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={18} />
                  <input 
                    required
                    type="text" 
                    placeholder="MM/YY"
                    maxLength={5}
                    value={paymentData.expiry}
                    onChange={(e) => setPaymentData({...paymentData, expiry: e.target.value})}
                    className={`w-full ${isAr ? 'pr-14 pl-4' : 'pl-14 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all`}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">CVV</label>
                <div className="relative">
                  <Lock className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={18} />
                  <input 
                    required
                    type="password" 
                    maxLength={3}
                    placeholder="123"
                    value={paymentData.cvv}
                    onChange={(e) => setPaymentData({...paymentData, cvv: e.target.value.replace(/\D/g, '')})}
                    className={`w-full ${isAr ? 'pr-14 pl-4' : 'pl-14 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all`}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-2xl flex items-start gap-3 border border-blue-100 mt-2">
               <ShieldCheck size={18} className="text-blue-600 mt-1 shrink-0" />
               <p className="text-[10px] font-bold text-blue-800 leading-relaxed">
                 {isAr ? 'سيتم خصم المبلغ من بطاقتك فوراً وتفعيل مزايا VIP PRO لمدة العضوية المختارة.' : 'The amount will be charged instantly, activating VIP PRO features for your selected term.'}
               </p>
            </div>

            <button 
              type="submit"
              disabled={isProcessing || !isFormValid}
              className={`w-full py-5 rounded-[2rem] font-black text-lg shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 mt-4 ${
                !isFormValid || isProcessing
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-900 text-white hover:bg-black shadow-gray-200'
              }`}
            >
              {isProcessing ? (
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>{isAr ? 'ادفع الآن وفعل العضوية' : 'Pay Now & Activate'}</span>
                  <ArrowUpRight size={20} />
                </>
              )}
            </button>
          </form>
        </section>
      )}

      {/* Subscription Settings */}
      <section className="bg-white p-6 rounded-[2.5rem] card-shadow border border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div className={isAr ? 'text-right' : 'text-left'}>
              <h4 className="font-black text-gray-900 text-sm">{isAr ? 'التجديد التلقائي' : 'Auto-Renewal'}</h4>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{isAr ? 'مفعل للدفع القادم' : 'Enabled for next cycle'}</p>
            </div>
          </div>
          <button 
            onClick={() => setAutoRenew(!autoRenew)}
            className={`transition-colors duration-300 ${autoRenew ? 'text-emerald-500' : 'text-gray-300'}`}
          >
            {autoRenew ? <ToggleRight size={44} strokeWidth={1.5} /> : <ToggleLeft size={44} strokeWidth={1.5} />}
          </button>
        </div>
      </section>

      {/* Benefits Comparison Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
               <ArrowRightCircle size={18} />
             </div>
             <h3 className="text-xl font-black text-gray-900">{isAr ? 'مقارنة المزايا' : 'Plan Comparison'}</h3>
           </div>
        </div>
        
        <div className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 card-shadow">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="p-5 text-right text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">{isAr ? 'الميزة' : 'FEATURE'}</th>
                  <th className="p-5 text-center bg-gray-100/30 border-b border-gray-100">
                    <span className="text-gray-400 text-[11px] font-black uppercase tracking-widest">Standard</span>
                  </th>
                  <th className="p-5 text-center bg-amber-50/50 border-b border-amber-100/30 border-x border-amber-100/10">
                    <div className="flex items-center justify-center gap-2">
                      <Crown size={14} className="text-amber-500" fill="currentColor" />
                      <span className="text-amber-600 text-[11px] font-black uppercase tracking-widest">VIP PRO</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {comparison.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/30 transition-colors group">
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="text-gray-300 group-hover:text-blue-500 transition-colors">
                          {row.icon}
                        </div>
                        <span className="font-bold text-gray-700">{row.feature}</span>
                      </div>
                    </td>
                    <td className="p-5 text-center bg-gray-50/10">
                      <div className={`inline-flex items-center justify-center font-black ${row.standard === '❌' ? 'text-gray-200' : 'text-gray-500'}`}>
                        {row.standard}
                      </div>
                    </td>
                    <td className={`p-5 text-center bg-amber-50/10 border-x border-amber-100/10 ${row.isHighlight ? 'bg-amber-100/10' : ''}`}>
                      <div className={`inline-flex items-center justify-center font-black ${row.pro === '✅' ? 'text-emerald-500' : 'text-amber-600'} ${row.pro === '✅' ? 'scale-125' : ''}`}>
                        {row.pro === '✅' ? <CheckCircle2 size={18} fill="currentColor" className="text-emerald-500 bg-white rounded-full" /> : row.pro}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Payment History Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-lg font-black text-gray-900">{isAr ? 'سجل المدفوعات' : 'Payment History'}</h3>
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
            <ReceiptText size={16} />
            <span>{MOCK_PAYMENTS.length} {isAr ? 'سجلات' : 'Transactions'}</span>
          </div>
        </div>

        <div className="space-y-4">
          {MOCK_PAYMENTS.map((payment) => {
            const statusCfg = getStatusConfig(payment.status);
            return (
              <div key={payment.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-50 card-shadow flex flex-col md:flex-row md:items-center justify-between hover:border-blue-100 hover:scale-[1.01] transition-all group cursor-default relative overflow-hidden">
                <div className={`absolute top-0 bottom-0 ${isAr ? 'right-0' : 'left-0'} w-1.5 ${statusCfg.classes.split(' ')[1].replace('text-', 'bg-')}`}></div>
                
                <div className="flex items-center gap-5 mb-4 md:mb-0">
                  <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center transition-colors shrink-0 ${statusCfg.classes.split(' ')[0]} ${statusCfg.classes.split(' ')[1]}`}>
                    <ReceiptText size={24} />
                  </div>
                  <div className={isAr ? 'text-right' : 'text-left'}>
                    <p className="text-base font-black text-gray-900 group-hover:text-blue-600 transition-colors">{payment.plan}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <CalendarDays size={12} />
                        <p className="text-[11px] font-bold tracking-tight">{formatDate(payment.date)}</p>
                      </div>
                      <span className="hidden sm:inline text-gray-200">•</span>
                      <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">TRX ID: {payment.id.split('_')[1]}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
                  <div className="flex flex-col items-start md:items-end">
                    <p className="text-xl font-black text-gray-900 leading-none">${payment.amount.toFixed(2)}</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1">Total Amount</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 shadow-sm ${statusCfg.classes}`}>
                      {statusCfg.icon}
                      {statusCfg.label}
                    </span>
                    <button 
                      className="w-10 h-10 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center hover:bg-gray-900 hover:text-white transition-all active:scale-90 shadow-sm" 
                      title={isAr ? 'تحميل الإيصال' : 'Download Receipt'}
                    >
                      <Download size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer Info */}
      <div className="p-8 bg-gray-50/50 rounded-[2.5rem] border border-dashed border-gray-200">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
            <Info size={18} />
          </div>
          <p className="text-[11px] text-gray-500 font-bold leading-relaxed text-center md:text-right flex-1">
            {isAr 
              ? 'تتم معالجة جميع المدفوعات بشكل آمن تماماً. يمكنك تعديل باقتك أو إلغاء التجديد التلقائي في أي وقت قبل 24 ساعة من موعد التجديد القادم لتجنب الخصم.' 
              : 'All payments are processed securely. You can modify your plan or disable auto-renewal at any time at least 24 hours before your next billing cycle to avoid charges.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default VIPDashboard;
