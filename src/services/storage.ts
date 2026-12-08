import {
  AuditLogEntry,
  AuthSession,
  Booking,
  GalleryItem,
  NotificationItem,
  Photographer,
  ServicePackage,
  StoredUser,
} from '../types';
import { SAMPLE_GALLERY_ART } from '../assets/samplePhotos';

const STORAGE_KEYS = {
  INITIALIZED: 'snapbook_v2_initialized',
  USERS: 'snapbook_v2_users',
  BOOKINGS: 'snapbook_v2_bookings',
  GALLERY: 'snapbook_v2_gallery',
  NOTIFICATIONS: 'snapbook_v2_notifications',
  AUDIT: 'snapbook_v2_audit',
  SESSION: 'snapbook_v2_session',
} as const;

export const STUDIO_SERVICES: ServicePackage[] = [
  {
    id: 'srv-wedding',
    slug: 'wedding',
    name: 'Wedding Photography',
    tagline: 'Editorial coverage for ceremonies & receptions',
    description:
      'Multi-camera documentary and candid wedding coverage with curated color-graded albums, drone highlights, and priority delivery.',
    basePrice: 25000,
    hourlyRate: 4500,
    defaultHours: 6,
    minHours: 3,
    maxHours: 14,
    deliverables: ['450+ Retouched Photos', 'Online Proofing Gallery', 'Same-Week Sneak Peek'],
    turnaroundDays: 7,
    badge: 'Most Popular',
  },
  {
    id: 'srv-portrait',
    slug: 'portrait',
    name: 'Portrait Sessions',
    tagline: 'Executive headshots & personal branding',
    description:
      'Precision-lit studio or on-location portraits tailored for corporate leadership profiles, LinkedIn refreshes, and personal portfolios.',
    basePrice: 5000,
    hourlyRate: 2000,
    defaultHours: 2,
    minHours: 1,
    maxHours: 6,
    deliverables: ['30 Retouched Portraits', 'Multiple Wardrobe Changes', '4K Web & Print Exports'],
    turnaroundDays: 3,
  },
  {
    id: 'srv-event',
    slug: 'event',
    name: 'Event Photography',
    tagline: 'Corporate summits, galas & launch events',
    description:
      'End-to-end event documentation covering keynote speakers, networking highlights, branding touchpoints, and press-ready selects.',
    basePrice: 8000,
    hourlyRate: 2500,
    defaultHours: 4,
    minHours: 2,
    maxHours: 12,
    deliverables: ['250+ Curated Images', '24-Hour Press Selects', 'Dedicated Cloud Archive'],
    turnaroundDays: 4,
    badge: 'Corporate Choice',
  },
  {
    id: 'srv-commercial',
    slug: 'commercial',
    name: 'Commercial Shoots',
    tagline: 'Product campaigns & enterprise brand assets',
    description:
      'High-resolution commercial product and workplace shoots calibrated for digital campaigns, e-commerce catalogs, and annual reports.',
    basePrice: 12000,
    hourlyRate: 3500,
    defaultHours: 4,
    minHours: 2,
    maxHours: 10,
    deliverables: ['Full Commercial License', 'Color-Matched Masters', 'RAW + Web Variants'],
    turnaroundDays: 5,
  },
  {
    id: 'srv-maternity',
    slug: 'maternity',
    name: 'Maternity & Newborn',
    tagline: 'Warm, gentle family milestone sessions',
    description:
      'Relaxed studio or home-comfort sessions designed with soft natural lighting, curated props, and timeless family keepsakes.',
    basePrice: 7000,
    hourlyRate: 2500,
    defaultHours: 3,
    minHours: 1,
    maxHours: 5,
    deliverables: ['60 Hand-Edited Keepsakes', 'Heirloom Print Readiness', 'Private Family Share Link'],
    turnaroundDays: 5,
  },
  {
    id: 'srv-fashion',
    slug: 'fashion',
    name: 'Fashion Photography',
    tagline: 'Lookbooks, designer campaigns & model tests',
    description:
      'High-impact editorial and studio strobe lookbook sessions built for apparel brands, talent agencies, and seasonal drops.',
    basePrice: 15000,
    hourlyRate: 4000,
    defaultHours: 4,
    minHours: 2,
    maxHours: 10,
    deliverables: ['Magazine-Grade Retouching', 'Tethered Live Review', 'Social Aspect Crops'],
    turnaroundDays: 5,
    badge: 'Studio Pro',
  },
];

export const STUDIO_PHOTOGRAPHERS: Photographer[] = [
  {
    id: 'ph-arjun',
    name: 'Arjun Kumar',
    initials: 'AK',
    specialty: 'Wedding & Portrait Specialist',
    categories: ['wedding', 'portrait'],
    rating: 4.9,
    reviewCount: 148,
    experienceYears: 8,
    bio: '8+ years capturing flagship ceremonies, executive portraits, and editorial storytelling with natural light mastery.',
    city: 'Bengaluru',
    availability: 'Available',
    completedShoots: 312,
    accentColor: 'bg-indigo-600',
  },
  {
    id: 'ph-priya',
    name: 'Priya Sharma',
    initials: 'PS',
    specialty: 'Fashion & Commercial',
    categories: ['fashion', 'commercial'],
    rating: 4.8,
    reviewCount: 119,
    experienceYears: 7,
    bio: 'Award-winning commercial and lookbook photographer partnering with consumer brands and creative directors.',
    city: 'Mumbai',
    availability: 'Available',
    completedShoots: 245,
    accentColor: 'bg-emerald-600',
  },
  {
    id: 'ph-raj',
    name: 'Raj Gupta',
    initials: 'RG',
    specialty: 'Event & Corporate',
    categories: ['event', 'commercial', 'portrait'],
    rating: 4.9,
    reviewCount: 174,
    experienceYears: 9,
    bio: 'Specialist in enterprise conferences, product keynotes, and multi-stage corporate event coverage.',
    city: 'Delhi NCR',
    availability: 'Limited',
    completedShoots: 390,
    accentColor: 'bg-sky-600',
  },
  {
    id: 'ph-sneha',
    name: 'Sneha Kapoor',
    initials: 'SK',
    specialty: 'Maternity & Family',
    categories: ['maternity', 'portrait', 'wedding'],
    rating: 5.0,
    reviewCount: 96,
    experienceYears: 6,
    bio: 'Known for serene, emotionally resonant maternity, newborn, and intimate family portrait sessions.',
    city: 'Pune',
    availability: 'Available',
    completedShoots: 198,
    accentColor: 'bg-violet-600',
  },
];

function createSeedUsers(): StoredUser[] {
  return [
    {
      id: 'admin-001',
      name: 'Yallaling Reddy',
      username: 'admin',
      email: 'admin@snapbook.io',
      password: 'admin123',
      phone: '+91 96864 93314',
      organization: 'SnapBook Enterprise HQ',
      city: 'Bengaluru',
      role: 'admin',
      status: 'active',
      avatarColor: 'bg-indigo-600',
      createdAt: '2025-01-10T09:00:00.000Z',
    },
    {
      id: 'usr-101',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@snapbook.io',
      password: 'User@123',
      phone: '+91 98450 22190',
      organization: 'Zenith Tech Corp',
      city: 'Bengaluru',
      role: 'user',
      status: 'active',
      avatarColor: 'bg-indigo-600',
      createdAt: '2025-08-14T10:30:00.000Z',
    },
    {
      id: 'usr-102',
      name: 'Meera Nair',
      email: 'meera.nair@lumina.in',
      password: 'User@123',
      phone: '+91 98201 44512',
      organization: 'Lumina Retail Pvt Ltd',
      city: 'Mumbai',
      role: 'user',
      status: 'active',
      avatarColor: 'bg-emerald-600',
      createdAt: '2025-09-02T11:15:00.000Z',
    },
    {
      id: 'usr-103',
      name: 'Rohan Kulkarni',
      email: 'rohan.k@apexventures.in',
      password: 'User@123',
      phone: '+91 97652 30881',
      organization: 'Apex Ventures',
      city: 'Pune',
      role: 'user',
      status: 'active',
      avatarColor: 'bg-sky-600',
      createdAt: '2025-10-19T14:20:00.000Z',
    },
    {
      id: 'usr-104',
      name: 'Ananya Iyer',
      email: 'ananya.iyer@gmail.com',
      password: 'User@123',
      phone: '+91 94440 77821',
      organization: 'Personal Studio Client',
      city: 'Chennai',
      role: 'user',
      status: 'active',
      avatarColor: 'bg-violet-600',
      createdAt: '2025-11-05T08:45:00.000Z',
    },
    {
      id: 'usr-105',
      name: 'Vikram Singh',
      email: 'vikram.singh@horizonmedia.co',
      password: 'User@123',
      phone: '+91 98112 65009',
      organization: 'Horizon Media Group',
      city: 'Delhi NCR',
      role: 'user',
      status: 'suspended',
      avatarColor: 'bg-amber-600',
      createdAt: '2025-12-01T16:10:00.000Z',
    },
  ];
}

function getOffsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createSeedBookings(): Booking[] {
  return [
    {
      id: 'SB-2041',
      userId: 'usr-101',
      userName: 'Aarav Mehta',
      userEmail: 'aarav.mehta@snapbook.io',
      serviceId: 'srv-event',
      serviceName: 'Event Photography',
      serviceCategory: 'event',
      photographerId: 'ph-raj',
      photographerName: 'Raj Gupta',
      date: getOffsetDate(12),
      time: '10:00',
      hours: 5,
      amount: 15500,
      paymentMethod: 'Credit Card',
      location: 'JW Marriott Convention Hall, Bengaluru',
      notes: 'Annual leadership summit with 2 keynote stages.',
      status: 'approved',
      adminNotes: 'Confirmed dual-camera rig with Raj Gupta.',
      createdAt: '2026-11-28T09:15:00.000Z',
      updatedAt: '2026-11-29T11:40:00.000Z',
    },
    {
      id: 'SB-2042',
      userId: 'usr-101',
      userName: 'Aarav Mehta',
      userEmail: 'aarav.mehta@snapbook.io',
      serviceId: 'srv-portrait',
      serviceName: 'Portrait Sessions',
      serviceCategory: 'portrait',
      photographerId: 'ph-arjun',
      photographerName: 'Arjun Kumar',
      date: getOffsetDate(5),
      time: '14:30',
      hours: 2,
      amount: 5000,
      paymentMethod: 'UPI',
      location: 'SnapBook Indiranagar Studio B',
      notes: 'Executive board headshot refresh (4 team leads).',
      status: 'pending',
      createdAt: '2026-12-06T08:05:00.000Z',
      updatedAt: '2026-12-06T08:05:00.000Z',
    },
    {
      id: 'SB-2038',
      userId: 'usr-101',
      userName: 'Aarav Mehta',
      userEmail: 'aarav.mehta@snapbook.io',
      serviceId: 'srv-commercial',
      serviceName: 'Commercial Shoots',
      serviceCategory: 'commercial',
      photographerId: 'ph-priya',
      photographerName: 'Priya Sharma',
      date: getOffsetDate(-18),
      time: '11:00',
      hours: 4,
      amount: 19000,
      paymentMethod: 'Credit Card',
      location: 'Zenith Hardware Lab, Whitefield',
      notes: 'Hardware product launch macro stills.',
      status: 'completed',
      adminNotes: 'Gallery delivered in 4K master archive.',
      createdAt: '2026-10-30T12:00:00.000Z',
      updatedAt: '2026-11-22T17:15:00.000Z',
    },
    {
      id: 'SB-2043',
      userId: 'usr-102',
      userName: 'Meera Nair',
      userEmail: 'meera.nair@lumina.in',
      serviceId: 'srv-fashion',
      serviceName: 'Fashion Photography',
      serviceCategory: 'fashion',
      photographerId: 'ph-priya',
      photographerName: 'Priya Sharma',
      date: getOffsetDate(9),
      time: '09:30',
      hours: 6,
      amount: 31000,
      paymentMethod: 'Debit Card',
      location: 'Bandra Cyclorama Loft, Mumbai',
      notes: 'Resort collection 2027 editorial lookbook.',
      status: 'pending',
      createdAt: '2026-12-07T06:20:00.000Z',
      updatedAt: '2026-12-07T06:20:00.000Z',
    },
    {
      id: 'SB-2035',
      userId: 'usr-102',
      userName: 'Meera Nair',
      userEmail: 'meera.nair@lumina.in',
      serviceId: 'srv-commercial',
      serviceName: 'Commercial Shoots',
      serviceCategory: 'commercial',
      photographerId: 'ph-priya',
      photographerName: 'Priya Sharma',
      date: getOffsetDate(-32),
      time: '10:30',
      hours: 6,
      amount: 26000,
      paymentMethod: 'Credit Card',
      location: 'Lumina Flagship Studio, Lower Parel',
      notes: 'Winter catalog flat-lay and hero assets.',
      status: 'completed',
      createdAt: '2026-10-12T09:00:00.000Z',
      updatedAt: '2026-11-08T14:00:00.000Z',
    },
    {
      id: 'SB-2044',
      userId: 'usr-103',
      userName: 'Rohan Kulkarni',
      userEmail: 'rohan.k@apexventures.in',
      serviceId: 'srv-wedding',
      serviceName: 'Wedding Photography',
      serviceCategory: 'wedding',
      photographerId: 'ph-arjun',
      photographerName: 'Arjun Kumar',
      date: getOffsetDate(21),
      time: '16:00',
      hours: 8,
      amount: 43000,
      paymentMethod: 'Credit Card',
      location: 'Conrad Ballroom, Pune',
      notes: 'Full evening sangeet & reception coverage.',
      status: 'approved',
      adminNotes: 'Assigned senior associate second shooter.',
      createdAt: '2026-11-18T13:10:00.000Z',
      updatedAt: '2026-11-20T10:00:00.000Z',
    },
    {
      id: 'SB-2031',
      userId: 'usr-103',
      userName: 'Rohan Kulkarni',
      userEmail: 'rohan.k@apexventures.in',
      serviceId: 'srv-event',
      serviceName: 'Event Photography',
      serviceCategory: 'event',
      photographerId: 'ph-raj',
      photographerName: 'Raj Gupta',
      date: getOffsetDate(-45),
      time: '18:00',
      hours: 4,
      amount: 13000,
      paymentMethod: 'UPI',
      location: 'Westin Koregaon Park, Pune',
      notes: 'Investor dinner & fireside chat.',
      status: 'completed',
      createdAt: '2026-09-25T11:30:00.000Z',
      updatedAt: '2026-10-26T09:45:00.000Z',
    },
    {
      id: 'SB-2045',
      userId: 'usr-104',
      userName: 'Ananya Iyer',
      userEmail: 'ananya.iyer@gmail.com',
      serviceId: 'srv-maternity',
      serviceName: 'Maternity & Newborn',
      serviceCategory: 'maternity',
      photographerId: 'ph-sneha',
      photographerName: 'Sneha Kapoor',
      date: getOffsetDate(7),
      time: '10:00',
      hours: 3,
      amount: 9500,
      paymentMethod: 'Wallet',
      location: 'Natural Light Conservatory, Chennai',
      notes: 'Soft pastel backdrop requested.',
      status: 'approved',
      createdAt: '2026-12-01T15:00:00.000Z',
      updatedAt: '2026-12-02T09:20:00.000Z',
    },
    {
      id: 'SB-2029',
      userId: 'usr-104',
      userName: 'Ananya Iyer',
      userEmail: 'ananya.iyer@gmail.com',
      serviceId: 'srv-wedding',
      serviceName: 'Wedding Photography',
      serviceCategory: 'wedding',
      photographerId: 'ph-arjun',
      photographerName: 'Arjun Kumar',
      date: getOffsetDate(-70),
      time: '08:00',
      hours: 10,
      amount: 52000,
      paymentMethod: 'Credit Card',
      location: 'Taj Fisherman Cove, Chennai',
      notes: 'Destination wedding two-part session.',
      status: 'completed',
      createdAt: '2026-08-22T10:15:00.000Z',
      updatedAt: '2026-09-30T18:30:00.000Z',
    },
    {
      id: 'SB-2039',
      userId: 'usr-105',
      userName: 'Vikram Singh',
      userEmail: 'vikram.singh@horizonmedia.co',
      serviceId: 'srv-portrait',
      serviceName: 'Portrait Sessions',
      serviceCategory: 'portrait',
      photographerId: 'ph-raj',
      photographerName: 'Raj Gupta',
      date: getOffsetDate(-5),
      time: '15:00',
      hours: 2,
      amount: 5000,
      paymentMethod: 'Debit Card',
      location: 'CyberHub Studio Pod, Gurugram',
      notes: 'Podcast host press kit portraits.',
      status: 'cancelled',
      adminNotes: 'Cancelled by client prior to session window.',
      createdAt: '2026-11-24T14:40:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ];
}

function createSeedGallery(): GalleryItem[] {
  return [
    {
      id: 'gal-101',
      userId: 'usr-101',
      title: 'Executive Leadership Portrait',
      category: 'portrait',
      bookingId: 'SB-2042',
      photographerName: 'Arjun Kumar',
      capturedAt: '2026-11-18',
      imageUrl: SAMPLE_GALLERY_ART.portraitExecutive,
      favorite: true,
      resolution: '6000 × 4000 px',
      tags: ['Executive', 'Studio', '85mm'],
    },
    {
      id: 'gal-102',
      userId: 'usr-101',
      title: 'Zenith Hardware Launch Hero',
      category: 'commercial',
      bookingId: 'SB-2038',
      photographerName: 'Priya Sharma',
      capturedAt: '2026-11-20',
      imageUrl: SAMPLE_GALLERY_ART.commercialProduct,
      favorite: true,
      resolution: '7952 × 5304 px',
      tags: ['Commercial', 'Product', 'Key Light'],
    },
    {
      id: 'gal-103',
      userId: 'usr-101',
      title: 'Annual Tech Summit Stage',
      category: 'event',
      bookingId: 'SB-2041',
      photographerName: 'Raj Gupta',
      capturedAt: '2026-10-14',
      imageUrl: SAMPLE_GALLERY_ART.eventKeynote,
      favorite: false,
      resolution: '5472 × 3648 px',
      tags: ['Corporate', 'Keynote', 'Stage'],
    },
    {
      id: 'gal-104',
      userId: 'usr-101',
      title: 'Monochrome Studio Lookbook',
      category: 'fashion',
      photographerName: 'Priya Sharma',
      capturedAt: '2026-09-29',
      imageUrl: SAMPLE_GALLERY_ART.fashionEditorial,
      favorite: false,
      resolution: '6240 × 4160 px',
      tags: ['Editorial', 'Color Graded'],
    },
  ];
}

function createSeedNotifications(): NotificationItem[] {
  return [
    {
      id: 'notif-1',
      recipientRole: 'user',
      recipientUserId: 'usr-101',
      title: 'Booking Approved (#SB-2041)',
      message: 'Event Photography with Raj Gupta has been confirmed for your upcoming summit.',
      type: 'success',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      relatedBookingId: 'SB-2041',
    },
    {
      id: 'notif-2',
      recipientRole: 'user',
      recipientUserId: 'usr-101',
      title: 'Deliverables Ready (#SB-2038)',
      message: 'High-resolution commercial stills have been added to your Photo Gallery.',
      type: 'info',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      relatedBookingId: 'SB-2038',
    },
    {
      id: 'notif-3',
      recipientRole: 'admin',
      title: '2 Pending Bookings Require Review',
      message: 'Aarav Mehta (#SB-2042) and Meera Nair (#SB-2043) are awaiting studio confirmation.',
      type: 'warning',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      relatedBookingId: 'SB-2043',
    },
  ];
}

function createSeedAuditLogs(): AuditLogEntry[] {
  return [
    {
      id: 'aud-101',
      timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      actorId: 'usr-102',
      actorName: 'Meera Nair',
      actorRole: 'user',
      action: 'BOOKING_CREATED',
      targetType: 'booking',
      targetId: 'SB-2043',
      summary: 'Submitted Fashion Photography request (6 hrs, ₹31,000) with Priya Sharma.',
    },
    {
      id: 'aud-102',
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      actorId: 'usr-101',
      actorName: 'Aarav Mehta',
      actorRole: 'user',
      action: 'BOOKING_CREATED',
      targetType: 'booking',
      targetId: 'SB-2042',
      summary: 'Submitted Portrait Sessions request (2 hrs, ₹5,000) with Arjun Kumar.',
    },
    {
      id: 'aud-103',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      actorId: 'admin-001',
      actorName: 'Yallaling Reddy',
      actorRole: 'admin',
      action: 'BOOKING_APPROVED',
      targetType: 'booking',
      targetId: 'SB-2045',
      summary: 'Approved Maternity & Newborn session for Ananya Iyer.',
    },
    {
      id: 'aud-104',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      actorId: 'admin-001',
      actorName: 'Yallaling Reddy',
      actorRole: 'admin',
      action: 'USER_STATUS_UPDATED',
      targetType: 'user',
      targetId: 'usr-105',
      summary: 'Updated account status for Vikram Singh to suspended.',
    },
  ];
}

const syncChannel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('snapbook_enterprise_sync') : null;

export function broadcastDataChange(entity: string): void {
  try {
    syncChannel?.postMessage({ entity, timestamp: Date.now() });
    window.dispatchEvent(new CustomEvent('snapbook:data-changed', { detail: { entity } }));
  } catch {
    // Ignore broadcast errors in restricted frames
  }
}

export function subscribeToDataChanges(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith('snapbook_v2_')) {
      callback();
    }
  };
  const onCustom = () => callback();
  const onBroadcast = () => callback();

  window.addEventListener('storage', onStorage);
  window.addEventListener('snapbook:data-changed', onCustom);
  syncChannel?.addEventListener('message', onBroadcast);

  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('snapbook:data-changed', onCustom);
    syncChannel?.removeEventListener('message', onBroadcast);
  };
}

export function ensureSeedData(): void {
  if (typeof window === 'undefined') return;
  const alreadyInit = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (alreadyInit === 'true') return;

  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(createSeedUsers()));
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(createSeedBookings()));
  localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(createSeedGallery()));
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(createSeedNotifications()));
  localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(createSeedAuditLogs()));
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

export function readCollection<T>(key: keyof typeof STORAGE_KEYS, fallback: T): T {
  ensureSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeCollection<T>(key: keyof typeof STORAGE_KEYS, value: T, entityName: string): void {
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  broadcastDataChange(entityName);
}

export function readSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function writeSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } else {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  }
  broadcastDataChange('session');
}

export function simulateLatency(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function resetAllDemoData(): void {
  localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
  ensureSeedData();
  broadcastDataChange('reset');
}
