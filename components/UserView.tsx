
import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Stethoscope, 
  Timer, 
  Zap, 
  Search, 
  Crown, 
  Star, 
  ChevronLeft, 
  Calendar, 
  QrCode, 
  MessageSquare, 
  X, 
  MapPin, 
  CheckCircle2,
  Clock,
  History,
  XCircle,
  Map as MapIcon,
  List as ListIcon,
  ScanLine,
  RefreshCcw,
  Lock,
  Hash,
  Filter,
  Layers,
  Activity,
  ChevronRight,
  ClipboardCheck,
  CalendarX,
  Camera,
  AlertCircle
} from 'lucide-react';
import { Organization, Booking, User, BookingStatus } from '../types';
import MapView from './MapView';
import { QrReader } from 'react-qr-reader';
import CountdownTimer from './CountdownTimer';

interface UserViewProps {
  organizations: Organization[];
  bookings: Booking[];
  user: User;
  onJoinQueue: (orgId: string) => void;
  onNavigate: (view: 'home' | 'ticket' | 'profile' | 'support') => void;
  onUpdateStatus?: (bookingId: string, status: BookingStatus) => void;
}

const UserView: React.FC<UserViewProps> = ({ organizations, bookings, user, onJoinQueue, onNavigate, onUpdateStatus }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const activeBooking = bookings.find(b => 
    b.userId === user.uid && 
    (b.status === BookingStatus.WAITING || b.status === BookingStatus.IN_SERVICE)
  );

  const activeOrg = activeBooking ? organizations.find(o => o.id === activeBooking.orgId) : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20 relative">
      
      {/* Active Ticket Hero with Emerald Gradient from Logo */}
      <section className={`relative overflow-hidden rounded-[2.5rem] p-8 text-white shadow-2xl card-shadow transition-all duration-500 ${activeBooking ? 'tabor-green-gradient' : 'bg-gray-100'}`}>
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        
        {activeBooking ? (
          <>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
                  <Stethoscope size={30} />
                </div>
                <div className={isAr ? 'text-right' : 'text-left'}>
                  <h3 className="text-xl font-black">{isAr ? activeOrg?.name_ar : activeOrg?.name_en}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-white/20 px-2 py-0.5 rounded-lg text-[10px] font-black tracking-widest flex items-center gap-1">
                      <Hash size={12} /> {activeBooking.queue_number}
                    </span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-lg text-[10px] font-black tracking-widest flex items-center gap-1">
                      <Activity size={12} /> {activeBooking.status === BookingStatus.WAITING ? t('waiting') : t('in_service')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-end">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-bold opacity-80 uppercase tracking-wider">{isAr ? 'الوقت المتبقي' : 'TIME REMAINING'}</p>
                  {activeBooking.status === BookingStatus.WAITING && (
                    <CountdownTimer 
                      timestamp={activeBooking.timestamp} 
                      waitTimeMinutes={activeBooking.estimated_wait_time || 0} 
                    />
                  )}
                  {activeBooking.status === BookingStatus.IN_SERVICE && (
                    <p className="text-sm font-black">{isAr ? 'أنت قيد الخدمة الآن' : 'You are in service'}</p>
                  )}
                </div>
                <button 
                  onClick={() => onNavigate('ticket')}
                  className="px-4 py-2 bg-white text-[#10B981] rounded-xl font-black text-[10px] uppercase shadow-lg"
                >
                  {isAr ? 'عرض التذكرة' : 'View Ticket'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-4 relative z-10">
            <h3 className="text-xl font-black text-gray-400 mb-2">{isAr ? 'لا توجد حجوزات نشطة' : 'No Active Bookings'}</h3>
            <p className="text-xs text-gray-500 font-bold">{isAr ? 'اختر مؤسسة من الأسفل لحجز دورك' : 'Select an organization below to join a queue'}</p>
          </div>
        )}
      </section>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search')}
            className="w-full pr-14 pl-6 py-5 bg-white rounded-[2rem] border border-gray-50 shadow-sm focus:ring-4 focus:ring-blue-50 transition-all font-bold text-gray-800"
          />
        </div>
      </div>

      <div className="space-y-4">
        {organizations.filter(o => isAr ? o.name_ar.includes(searchQuery) : o.name_en.toLowerCase().includes(searchQuery.toLowerCase())).map((org) => (
          <div key={org.id} onClick={() => setSelectedOrg(org)} className="bg-white p-5 rounded-[2.25rem] border border-gray-50 card-shadow flex items-center gap-4 hover:scale-[1.02] transition-all cursor-pointer group">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
              <Stethoscope size={32} />
            </div>
            <div className="flex-1 text-right">
              <h4 className="font-black text-gray-900 text-base">{isAr ? org.name_ar : org.name_en}</h4>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{org.category}</p>
            </div>
            <ChevronLeft size={18} className={`text-gray-300 ${isAr ? '' : 'rotate-180'}`} />
          </div>
        ))}
      </div>

      {selectedOrg && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-10 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom-20 duration-500">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-gray-900">{isAr ? 'تأكيد الحجز' : 'Confirm Booking'}</h3>
              <button onClick={() => setSelectedOrg(null)} className="p-2 bg-gray-100 rounded-full text-gray-500"><X size={20} /></button>
            </div>
            <div className="bg-blue-50/50 p-6 rounded-3xl border border-[#2563EB]/10 mb-8 flex items-center gap-5">
              <div className="w-16 h-16 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white"><Stethoscope size={32} /></div>
              <h4 className="text-xl font-black text-[#2563EB]">{isAr ? selectedOrg.name_ar : selectedOrg.name_en}</h4>
            </div>
            <button 
              onClick={() => { onJoinQueue(selectedOrg.id); setSelectedOrg(null); }}
              className="w-full py-5 tabor-green-gradient text-white rounded-[2rem] font-black text-lg shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-transform"
            >
              <CheckCircle2 size={24} />
              <span>{isAr ? 'انضم للطابور الآن' : 'Join Queue Now'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserView;
