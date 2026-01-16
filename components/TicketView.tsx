
import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  QrCode, 
  Share2, 
  Download, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  ChevronLeft,
  Crown
} from 'lucide-react';
import { Booking } from '../types';
import CountdownTimer from './CountdownTimer';

interface TicketViewProps {
  booking?: Booking;
}

const TicketView: React.FC<TicketViewProps> = ({ booking }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-gray-100 text-gray-300 rounded-full flex items-center justify-center mb-6">
          <QrCode size={48} />
        </div>
        <h3 className="text-2xl font-black text-gray-900 mb-2">{isAr ? 'لا يوجد تذكرة نشطة' : 'No Active Ticket'}</h3>
        <p className="text-gray-500 font-medium px-12 leading-relaxed">
          {isAr ? 'قم بالانضمام إلى طابور في إحدى المؤسسات للحصول على تذكرة إلكترونية فورية.' : 'Join a queue at any organization to get an instant digital ticket.'}
        </p>
      </div>
    );
  }

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${booking.id}&bgcolor=ffffff&color=0f172a&qzone=2`;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500 pb-20">
      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden card-shadow border border-gray-50 relative">
        <div className="absolute top-6 left-6 z-10">
          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-2 ${
            booking.status === 'in_service' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${booking.status === 'in_service' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-ping'}`}></div>
            {booking.status === 'in_service' ? (isAr ? 'قيد الخدمة الآن' : 'In Service Now') : (isAr ? 'في الانتظار' : 'Waiting')}
          </span>
        </div>

        <div className="bg-gray-50/50 p-10 pt-16 text-center border-b border-dashed border-gray-200 relative">
          <div className="absolute -bottom-4 -left-4 w-8 h-8 bg-white rounded-full"></div>
          <div className="absolute -bottom-4 -right-4 w-8 h-8 bg-white rounded-full"></div>
          
          <p className="text-gray-400 font-black text-xs uppercase tracking-[0.2em] mb-3">{isAr ? 'رقم التذكرة' : 'Ticket Number'}</p>
          <h2 className="text-7xl font-black text-blue-600 tracking-tighter mb-4">{booking.queue_number}</h2>
          
          {/* Real-time Countdown */}
          {booking.status !== 'in_service' && (
            <div className="mt-4 scale-110">
              <CountdownTimer 
                timestamp={booking.timestamp} 
                waitTimeMinutes={booking.estimated_wait_time || 0} 
                size="lg" 
              />
            </div>
          )}
        </div>

        <div className="p-10 flex flex-col items-center">
          <div className="w-64 h-64 bg-white rounded-[2.5rem] p-6 mb-6 border-4 border-gray-50 flex items-center justify-center shadow-inner">
             <img src={qrCodeUrl} alt="QR Code" className="w-full h-full object-contain" />
          </div>
          
          <div className="text-center space-y-2 mb-8 px-4">
            <p className="text-gray-500 text-sm font-bold leading-relaxed">
              {isAr ? 'يرجى إبراز هذا الرمز عند الوصول للمؤسسة لتأكيد الحضور وبدء الخدمة.' : 'Please present this code at the organization to confirm arrival and start service.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="p-5 bg-blue-50 rounded-3xl border border-blue-100 text-center">
              <Clock size={20} className="mx-auto mb-2 text-blue-600" />
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">{isAr ? 'وقت البدء' : 'Join Time'}</p>
              <p className="text-sm font-black text-blue-900">{new Date(booking.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
            <div className="p-5 bg-emerald-50 rounded-3xl border border-emerald-100 text-center">
              <MapPin size={20} className="mx-auto mb-2 text-emerald-600" />
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">{isAr ? 'المسافة' : 'Distance'}</p>
              <p className="text-sm font-black text-emerald-900">1.2 كم</p>
            </div>
          </div>
        </div>

        <div className="px-10 pb-10 flex gap-3">
           <button className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2">
             <Share2 size={18} /> {isAr ? 'مشاركة' : 'Share'}
           </button>
           <button className="flex-1 py-4 border-2 border-gray-100 text-gray-900 rounded-2xl font-black text-sm flex items-center justify-center gap-2">
             <Download size={18} /> {isAr ? 'حفظ' : 'Save'}
           </button>
        </div>
      </div>

      <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-6 rounded-[2.5rem] text-white flex items-center gap-5 shadow-xl shadow-amber-100">
        <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
          <Crown size={28} fill="currentColor" />
        </div>
        <div className="flex-1">
          <p className="font-black text-lg leading-tight">{isAr ? 'احصل على الأولوية!' : 'Get Priority!'}</p>
          <p className="text-xs font-bold opacity-80 mt-1">{isAr ? 'تجاوز الانتظار فوراً مع عضوية PRO' : 'Skip the wait with PRO membership'}</p>
        </div>
        <ChevronLeft size={24} className={`opacity-60 ${isAr ? '' : 'rotate-180'}`} />
      </div>
    </div>
  );
};

export default TicketView;
