import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface AvatarPreviewModalProps {
  isOpen: boolean;
  imageUrl?: string;
  name?: string;
  onClose: () => void;
}

export const AvatarPreviewModal: React.FC<AvatarPreviewModalProps> = ({
  isOpen,
  imageUrl,
  name,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  return (
    <div
      id="modal-avatar-preview"
      role="dialog"
      aria-modal="true"
      aria-label={name ? `${name}'s profile picture` : 'Profile picture preview'}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-w-sm w-full flex flex-col items-center gap-4"
      >
        <div className="w-full flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate pr-2">
            {name || 'Profile Picture'}
          </h3>
          <button
            id="btn-close-avatar-preview"
            type="button"
            onClick={onClose}
            aria-label="Close profile picture preview"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-60 h-60 sm:w-72 sm:h-72 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-700 shadow-md">
          <img
            src={imageUrl}
            alt={name ? `${name}'s profile picture` : 'Profile picture'}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};
