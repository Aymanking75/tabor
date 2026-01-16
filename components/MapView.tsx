
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Organization } from '../types';
import { useTranslation } from 'react-i18next';
import { Zap, Timer, Star, CheckCircle2, Navigation, MapPin, TrendingUp, Activity } from 'lucide-react';

// Haversine formula for distance calculation
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const MapController = ({ userLocation, organizations }: { userLocation: [number, number] | null, organizations: Organization[] }) => {
  const map = useMap();

  useEffect(() => {
    if (userLocation || organizations.length > 0) {
      const bounds = L.latLngBounds([]);
      if (userLocation) bounds.extend(userLocation);
      organizations.forEach(org => bounds.extend([org.latitude, org.longitude]));
      
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15, animate: true });
      }
    }
  }, [userLocation, organizations, map]);

  return null;
};

const createOrgMarker = () => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center group">
        <div class="w-11 h-11 bg-gradient-to-br from-emerald-500 to-emerald-800 rounded-full rounded-bl-none rotate-45 flex items-center justify-center shadow-2xl border-2 border-white transition-all group-hover:scale-110 group-hover:-translate-y-1">
          <div class="-rotate-45 text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
        </div>
        <div class="absolute -bottom-2 w-5 h-1.5 bg-black/20 rounded-full blur-[2px]"></div>
      </div>
    `,
    className: 'custom-org-marker',
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -50]
  });
};

const createUserMarker = () => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <div class="absolute w-10 h-10 bg-blue-500/30 rounded-full animate-ping"></div>
        <div class="relative w-6 h-6 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white">
          <div class="w-2 h-2 bg-white rounded-full"></div>
        </div>
      </div>
    `,
    className: 'user-location-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

interface MapViewProps {
  organizations: Organization[];
  userLocation: [number, number] | null;
  onSelectOrg: (org: Organization) => void;
}

const MapView: React.FC<MapViewProps> = ({ organizations, userLocation, onSelectOrg }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const defaultCenter: [number, number] = [36.7538, 3.0588];

  const getWaitStatus = (minutes: number) => {
    if (minutes <= 15) return { color: 'text-emerald-500', bg: 'bg-emerald-50', label: isAr ? 'سريع' : 'Fast Flow' };
    if (minutes <= 30) return { color: 'text-amber-500', bg: 'bg-amber-50', label: isAr ? 'متوسط' : 'Moderate' };
    return { color: 'text-red-500', bg: 'bg-red-50', label: isAr ? 'مزدحم' : 'Busy' };
  };

  return (
    <div className="w-full h-full relative group animate-in fade-in duration-700">
      <MapContainer 
        center={userLocation || defaultCenter} 
        zoom={13} 
        scrollWheelZoom={true} 
        className="z-10 leaflet-custom-theme"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController userLocation={userLocation} organizations={organizations} />

        {userLocation && (
          <Marker position={userLocation} icon={createUserMarker()}>
            <Popup className="tabor-popup min-w-[120px]">
              <p className="text-center font-black text-blue-600 text-[10px] uppercase tracking-widest p-2">
                {isAr ? 'أنت هنا' : 'You are here'}
              </p>
            </Popup>
          </Marker>
        )}

        {organizations.map((org) => {
          const distance = userLocation ? calculateDistance(userLocation[0], userLocation[1], org.latitude, org.longitude).toFixed(1) : null;
          const waitTime = org.avg_service_time * org.current_queue_count;
          const status = getWaitStatus(waitTime);

          return (
            <Marker 
              key={org.id} 
              position={[org.latitude, org.longitude]}
              icon={createOrgMarker()}
            >
              <Popup closeButton={false} className="tabor-popup">
                <div className={`p-5 w-72 ${isAr ? 'text-right' : 'text-left'} font-tajawal bg-white/95 backdrop-blur-md`}>
                  {/* Status Indicator */}
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-blue-100">
                       <Activity size={10} className="text-blue-500" />
                       {org.category}
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-lg shrink-0 border border-amber-100">
                      <Star size={10} fill="currentColor" />
                      <span className="text-[10px] font-black">{org.rating}</span>
                    </div>
                  </div>

                  <h4 className="font-black text-gray-900 text-lg leading-tight mb-1">
                    {isAr ? org.name_ar : org.name_en}
                  </h4>
                  
                  {distance && (
                    <div className="flex items-center gap-1 text-gray-400 text-[10px] font-bold mb-4">
                      <MapPin size={10} />
                      <span>{isAr ? `على بعد ${distance} كم` : `${distance} km away`}</span>
                    </div>
                  )}

                  {/* Wait Time Display Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className={`p-3 rounded-2xl flex flex-col items-center justify-center border transition-colors ${status.bg} ${status.color} border-current/20`}>
                      <Timer size={16} className="mb-1" />
                      <span className="text-[9px] font-black uppercase tracking-tighter opacity-70">{isAr ? 'وقت الانتظار' : 'EST. WAIT'}</span>
                      <span className="text-sm font-black">{waitTime} {t('mins')}</span>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-2xl flex flex-col items-center justify-center border border-gray-100 text-gray-500">
                      <Zap size={16} className="text-gray-400 mb-1" />
                      <span className="text-[9px] font-black uppercase tracking-tighter opacity-70">{isAr ? 'قائمة الانتظار' : 'WAIT LIST'}</span>
                      <span className="text-sm font-black text-gray-700">{org.current_queue_count} {isAr ? 'أشخاص' : 'ahead'}</span>
                    </div>
                  </div>

                  {/* Flow Status Bar */}
                  <div className="mb-5 flex items-center justify-between px-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{isAr ? 'حالة الحركة' : 'TRAFFIC STATUS'}</p>
                     <span className={`text-[10px] font-black uppercase ${status.color}`}>{status.label}</span>
                  </div>

                  <button 
                    onClick={() => onSelectOrg(org)}
                    className="w-full py-4 bg-emerald-600 text-white rounded-[1.5rem] text-sm font-black shadow-xl shadow-emerald-100 flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all active:scale-95"
                  >
                    <CheckCircle2 size={18} />
                    <span>{isAr ? 'احجز مكانك الآن' : 'Join Queue Now'}</span>
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      <div className="absolute top-4 right-4 z-[20] flex flex-col gap-2">
         <button className="w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl flex items-center justify-center text-gray-600 border border-white hover:bg-white transition-all active:scale-90 pointer-events-auto">
            <Navigation size={22} />
         </button>
      </div>

      <style>{`
        .leaflet-custom-theme .leaflet-tile-pane {
          filter: grayscale(100%) brightness(108%) contrast(90%) opacity(0.8);
        }
        .tabor-popup .leaflet-popup-content-wrapper {
          border-radius: 2.5rem !important;
          padding: 0 !important;
          box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.15) !important;
          border: 1px solid rgba(255,255,255,0.7);
          backdrop-filter: blur(12px);
          overflow: hidden;
        }
        .tabor-popup .leaflet-popup-tip-container {
          display: none;
        }
        .tabor-popup .leaflet-popup-content {
          margin: 0 !important;
        }
        .custom-org-marker, .user-location-marker {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-container {
          background: #f8fafc !important;
        }
      `}</style>
    </div>
  );
};

export default MapView;
