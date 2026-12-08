import { Photographer, ServiceCategory, ServicePackage } from '../types';
import { STUDIO_PHOTOGRAPHERS, STUDIO_SERVICES } from './storage';

export function getServices(): ServicePackage[] {
  return STUDIO_SERVICES;
}

export function getServiceById(serviceId: string): ServicePackage | undefined {
  return STUDIO_SERVICES.find((s) => s.id === serviceId);
}

export function getPhotographers(): Photographer[] {
  return STUDIO_PHOTOGRAPHERS;
}

export function getPhotographerById(photographerId: string): Photographer | undefined {
  return STUDIO_PHOTOGRAPHERS.find((p) => p.id === photographerId);
}

export function getPhotographersForCategory(category: ServiceCategory): Photographer[] {
  const matched = STUDIO_PHOTOGRAPHERS.filter((p) => p.categories.includes(category));
  return matched.length > 0 ? matched : STUDIO_PHOTOGRAPHERS;
}

export function calculateBookingPrice(serviceId: string, hours: number): number {
  const srv = getServiceById(serviceId);
  if (!srv) return 0;
  const clampedHours = Math.max(srv.minHours, Math.min(srv.maxHours, Math.round(hours)));
  const extraHours = Math.max(0, clampedHours - srv.defaultHours);
  const discountedHours = Math.max(0, srv.defaultHours - clampedHours);
  const rawTotal = srv.basePrice + extraHours * srv.hourlyRate - discountedHours * Math.round(srv.hourlyRate * 0.6);
  return Math.max(Math.round(srv.basePrice * 0.65), rawTotal);
}
