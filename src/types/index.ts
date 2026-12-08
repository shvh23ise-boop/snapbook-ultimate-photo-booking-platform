export type Role = 'user' | 'admin';

export type UserStatus = 'active' | 'suspended';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  username?: string;
  phone: string;
  organization: string;
  city: string;
  role: Role;
  status: UserStatus;
  avatarUrl?: string;
  avatarColor: string;
  createdAt: string;
}

export interface StoredUser extends UserProfile {
  password: string;
}

export interface AuthSession {
  token: string;
  userId: string;
  role: Role;
  issuedAt: string;
  expiresAt: string;
}

export type ServiceCategory =
  | 'wedding'
  | 'portrait'
  | 'event'
  | 'commercial'
  | 'maternity'
  | 'fashion';

export interface ServicePackage {
  id: string;
  slug: ServiceCategory;
  name: string;
  tagline: string;
  description: string;
  basePrice: number;
  hourlyRate: number;
  defaultHours: number;
  minHours: number;
  maxHours: number;
  deliverables: string[];
  turnaroundDays: number;
  badge?: string;
}

export interface Photographer {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  categories: ServiceCategory[];
  rating: number;
  reviewCount: number;
  experienceYears: number;
  bio: string;
  city: string;
  availability: 'Available' | 'Limited' | 'Booked';
  completedShoots: number;
  accentColor: string;
}

export type PaymentMethod = 'Credit Card' | 'Debit Card' | 'UPI' | 'Wallet';

export type BookingStatus = 'pending' | 'approved' | 'completed' | 'rejected' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  serviceId: string;
  serviceName: string;
  serviceCategory: ServiceCategory;
  photographerId: string;
  photographerName: string;
  date: string;
  time: string;
  hours: number;
  amount: number;
  paymentMethod: PaymentMethod;
  location: string;
  notes: string;
  status: BookingStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingInput {
  userId: string;
  serviceId: string;
  photographerId: string;
  date: string;
  time: string;
  hours: number;
  paymentMethod: PaymentMethod;
  location: string;
  notes?: string;
}

export interface UpdateBookingInput {
  serviceId?: string;
  photographerId?: string;
  date?: string;
  time?: string;
  hours?: number;
  amount?: number;
  paymentMethod?: PaymentMethod;
  location?: string;
  notes?: string;
  status?: BookingStatus;
  adminNotes?: string;
}

export interface GalleryItem {
  id: string;
  userId: string;
  title: string;
  category: ServiceCategory;
  bookingId?: string;
  photographerName: string;
  capturedAt: string;
  imageUrl: string;
  favorite: boolean;
  resolution: string;
  tags: string[];
}

export interface NotificationItem {
  id: string;
  recipientRole: Role | 'all';
  recipientUserId?: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  relatedBookingId?: string;
}

export type AuditAction =
  | 'AUTH_LOGIN'
  | 'AUTH_LOGOUT'
  | 'AUTH_REGISTER'
  | 'AUTH_DENIED'
  | 'BOOKING_CREATED'
  | 'BOOKING_APPROVED'
  | 'BOOKING_REJECTED'
  | 'BOOKING_UPDATED'
  | 'BOOKING_COMPLETED'
  | 'BOOKING_CANCELLED'
  | 'BOOKING_DELETED'
  | 'USER_STATUS_UPDATED'
  | 'USER_CREATED'
  | 'USER_DELETED'
  | 'PROFILE_UPDATED'
  | 'GALLERY_ADDED'
  | 'GALLERY_DELETED';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: Role | 'system';
  action: AuditAction;
  targetType: 'booking' | 'user' | 'auth' | 'gallery' | 'profile';
  targetId: string;
  summary: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}
