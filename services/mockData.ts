import { Organization, Booking, BookingStatus } from '../types';

export const MOCK_ORGS: Organization[] = [
  {
    id: 'org1',
    name_ar: 'بنك الجزائر - العاصمة',
    name_en: 'Bank of Algeria - Algiers',
    category: 'Finance',
    avg_service_time: 15,
    current_queue_count: 8,
    latitude: 36.7538,
    longitude: 3.0588,
    rating: 4.7
  },
  {
    id: 'org2',
    name_ar: 'مستشفى مصطفى باشا الجامعي',
    name_en: 'Mustapha Pacha University Hospital',
    category: 'Healthcare',
    avg_service_time: 20,
    current_queue_count: 12,
    latitude: 36.7645,
    longitude: 3.0527,
    rating: 4.9
  },
  {
    id: 'org3',
    name_ar: 'بريد الجزائر - وهران',
    name_en: 'Algeria Post - Oran',
    category: 'Services',
    avg_service_time: 10,
    current_queue_count: 5,
    latitude: 35.6971,
    longitude: -0.6308,
    rating: 4.2
  },
  {
    id: 'org4',
    name_ar: 'اتصالات الجزائر - قسنطينة',
    name_en: 'Algerie Telecom - Constantine',
    category: 'Telecom',
    avg_service_time: 12,
    current_queue_count: 3,
    latitude: 36.3650,
    longitude: 6.6147,
    rating: 4.5
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    userId: 'u1',
    userName: 'Ahmed Ali',
    orgId: 'org1',
    status: BookingStatus.IN_SERVICE,
    queue_number: 'A-001',
    timestamp: Date.now() - 1000 * 60 * 10,
    is_vip: false
  },
  {
    id: 'b2',
    userId: 'u2',
    userName: 'Sara Smith',
    orgId: 'org1',
    status: BookingStatus.WAITING,
    queue_number: 'A-002',
    timestamp: Date.now() - 1000 * 60 * 5,
    is_vip: true
  }
];