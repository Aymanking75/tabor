
export enum BookingStatus {
  WAITING = 'waiting',
  IN_SERVICE = 'in_service',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export type Language = 'en' | 'ar';

export interface User {
  uid: string;
  name: string;
  phone: string;
  qr_code_hash: string;
  is_vip: boolean;
  vip_expiry?: number;
  vip_plan?: 'monthly' | 'annual';
  fcm_token: string;
  photoURL?: string;
}

export interface Organization {
  id: string;
  name_ar: string;
  name_en: string;
  category: string;
  avg_service_time: number; // in minutes
  current_queue_count: number;
  latitude: number;
  longitude: number;
  rating: number; // Star rating (1.0 to 5.0)
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  orgId: string;
  status: BookingStatus;
  queue_number: string;
  timestamp: number;
  is_vip: boolean;
  estimated_wait_time?: number; // in minutes
}

export interface PaymentRecord {
  id: string;
  date: number;
  amount: number;
  plan: string;
  status: 'paid' | 'pending' | 'failed';
}

export interface TrafficDataPoint {
  hour: string;
  load: number;
}
