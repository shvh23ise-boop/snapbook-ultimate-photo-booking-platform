import { GalleryItem, ServiceCategory, UserProfile } from '../types';
import { recordAuditEvent } from './auditService';
import { readCollection, simulateLatency, writeCollection } from './storage';

export async function listGalleryForUser(userId: string): Promise<GalleryItem[]> {
  await simulateLatency(100);
  const items = readCollection<GalleryItem[]>('GALLERY', []);
  return items
    .filter((item) => item.userId === userId)
    .sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
}

export async function addGalleryItem(
  input: {
    title: string;
    category: ServiceCategory;
    photographerName: string;
    imageUrl: string;
    tags?: string[];
  },
  actor: UserProfile
): Promise<GalleryItem> {
  await simulateLatency(150);
  const items = readCollection<GalleryItem[]>('GALLERY', []);
  const created: GalleryItem = {
    id: `gal-${Date.now().toString().slice(-5)}`,
    userId: actor.id,
    title: input.title.trim(),
    category: input.category,
    photographerName: input.photographerName.trim() || 'SnapBook Studio',
    capturedAt: new Date().toISOString().split('T')[0],
    imageUrl: input.imageUrl.trim(),
    favorite: false,
    resolution: '4000 × 2800 px',
    tags: input.tags && input.tags.length > 0 ? input.tags : ['Client Upload'],
  };

  writeCollection('GALLERY', [created, ...items], 'gallery');

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'GALLERY_ADDED',
    targetType: 'gallery',
    targetId: created.id,
    summary: `Added photo deliverable "${created.title}" to gallery.`,
  });

  return created;
}

export async function toggleGalleryFavorite(itemId: string): Promise<GalleryItem> {
  const items = readCollection<GalleryItem[]>('GALLERY', []);
  const idx = items.findIndex((i) => i.id === itemId);
  if (idx === -1) throw new Error('Photo not found.');
  const updated = { ...items[idx], favorite: !items[idx].favorite };
  const next = [...items];
  next[idx] = updated;
  writeCollection('GALLERY', next, 'gallery');
  return updated;
}

export async function deleteGalleryItem(itemId: string, actor: UserProfile): Promise<void> {
  await simulateLatency(120);
  const items = readCollection<GalleryItem[]>('GALLERY', []);
  const target = items.find((i) => i.id === itemId);
  if (!target) throw new Error('Photo not found.');

  writeCollection(
    'GALLERY',
    items.filter((i) => i.id !== itemId),
    'gallery'
  );

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'GALLERY_DELETED',
    targetType: 'gallery',
    targetId: itemId,
    summary: `Removed photo "${target.title}" from gallery.`,
  });
}
