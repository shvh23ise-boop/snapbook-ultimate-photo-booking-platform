import React, { useMemo, useState } from 'react';
import { Download, Heart, Image as ImageIcon, Maximize2, Plus, Trash2, Upload } from 'lucide-react';
import { GalleryItem, ServiceCategory } from '../../types';
import {
  addGalleryItem,
  deleteGalleryItem,
  toggleGalleryFavorite,
} from '../../services/galleryService';
import { SAMPLE_GALLERY_ART } from '../../assets/samplePhotos';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';
import { validateRequiredName, validateSafeImageUrl } from '../../utils/validators';
import { cn } from '../../utils/cn';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface GalleryTabProps {
  items: GalleryItem[];
  onRefresh: () => void;
}

const CATEGORIES: Array<{ id: ServiceCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Deliverables' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'event', label: 'Event' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'maternity', label: 'Maternity' },
];

export const GalleryTab: React.FC<GalleryTabProps> = ({ items, onRefresh }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('portrait');
  const [photographerName, setPhotographerName] = useState('Arjun Kumar');
  const [imageUrl, setImageUrl] = useState<string>(SAMPLE_GALLERY_ART.portraitExecutive);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (favoritesOnly && !item.favorite) return false;
      return true;
    });
  }, [items, categoryFilter, favoritesOnly]);

  const handleToggleFavorite = async (id: string) => {
    await toggleGalleryFavorite(id);
    onRefresh();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setFormError('Please upload an image under 1.5 MB for local workspace storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const titleErr = validateRequiredName(title, 'Photo title');
    const urlErr = !imageUrl.trim() ? 'Image source is required.' : validateSafeImageUrl(imageUrl);
    if (titleErr || urlErr) {
      setFormError(titleErr || urlErr || 'Check form fields.');
      return;
    }

    setBusy(true);
    try {
      await addGalleryItem(
        {
          title,
          category,
          photographerName,
          imageUrl,
        },
        user
      );
      showToast({
        variant: 'success',
        title: 'Photo added to gallery',
        description: `"${title}" is now available in your proofs library.`,
      });
      setTitle('');
      setAddModalOpen(false);
      onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !user) return;
    setBusy(true);
    try {
      await deleteGalleryItem(deleteTarget.id, user);
      showToast({ variant: 'info', title: 'Photo removed from gallery' });
      setDeleteTarget(null);
      onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={cn(
                'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
                categoryFilter === cat.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              )}
            >
              {cat.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              favoritesOnly
                ? 'bg-rose-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            )}
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            Favorites
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setAddModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Upload / Add Proof
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No gallery deliverables found"
          description="Upload reference boards or studio proofs to curate your private SnapBook collection."
          actionLabel="Add Photo Proof"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleToggleFavorite(item.id)}
                    aria-label={item.favorite ? 'Remove from favorites' : 'Mark favorite'}
                    className={cn(
                      'rounded-lg p-1.5 backdrop-blur-md transition',
                      item.favorite
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-950/60 text-white hover:bg-slate-950/80'
                    )}
                  >
                    <Heart className="h-3.5 w-3.5" fill={item.favorite ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`Inspect ${item.title}`}
                    className="rounded-lg bg-slate-950/60 p-1.5 text-white backdrop-blur-md transition hover:bg-slate-950/80"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.photographerName} • {formatDate(item.capturedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {item.category}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {item.resolution}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || 'Deliverable Preview'}
        subtitle={
          previewItem
            ? `Shot by ${previewItem.photographerName} • ${previewItem.resolution}`
            : undefined
        }
        size="xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl bg-slate-950">
              <img
                src={previewItem.imageUrl}
                alt={previewItem.title}
                className="mx-auto max-h-[60vh] w-auto object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {previewItem.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <a
                href={previewItem.imageUrl}
                download={`${previewItem.id}-${previewItem.title.replace(/\s+/g, '-').toLowerCase()}.svg`}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Proof
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Photo Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Photo to Private Gallery"
        subtitle="Upload an image file or reference a proof asset URL"
        size="md"
      >
        <form onSubmit={(e) => void handleAddSubmit(e)} className="space-y-4">
          {formError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {formError}
            </p>
          )}

          <div>
            <label htmlFor="gal-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Deliverable Title
            </label>
            <input
              id="gal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q4 Executive Team Headshot"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="gal-cat" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Category
              </label>
              <select
                id="gal-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="portrait">Portrait</option>
                <option value="commercial">Commercial</option>
                <option value="event">Event</option>
                <option value="fashion">Fashion</option>
                <option value="wedding">Wedding</option>
                <option value="maternity">Maternity</option>
              </select>
            </div>
            <div>
              <label htmlFor="gal-ph" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Photographer
              </label>
              <input
                id="gal-ph"
                type="text"
                value={photographerName}
                onChange={(e) => setPhotographerName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Upload Image File (Optional)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Choose PNG, JPG, or SVG (max 1.5 MB)</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="sr-only" />
            </label>
          </div>

          <div>
            <label htmlFor="gal-url" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Or Asset URL / Data URI
            </label>
            <input
              id="gal-url"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Save to Gallery'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Photo Proof?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}" from your personal gallery?`
            : ''
        }
        confirmLabel="Remove Photo"
        variant="danger"
        isBusy={busy}
      />
    </div>
  );
};
