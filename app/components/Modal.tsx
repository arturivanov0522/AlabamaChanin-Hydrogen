import {useEffect} from 'react';
import {IconClose} from '~/assets/icons';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

export function Modal({isOpen, onClose, children}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';

      // Handle escape key
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      document.addEventListener('keydown', handleEscape);

      return () => {
        document.body.style.overflow = 'unset';
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <button
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-label="Close modal"
        type="button"
      />

      {/* Modal Content */}
      <div className="relative z-10 bg-white w-[90vw] max-w-[600px] max-h-[80vh] overflow-y-auto p-8 rounded-lg shadow-lg">
        <button
          className="absolute cursor-pointer top-4 right-4"
          onClick={onClose}
          aria-label="Close modal"
        >
          <IconClose color="text" size="w-[20px] h-[20px]" />
        </button>

        {children}
      </div>
    </div>
  );
}
