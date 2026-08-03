'use client';

import { useEffect } from 'react';

interface ToastProps {
  show: boolean;
  onClose: () => void;
  message?: string;
}

export default function Toast({ show, onClose, message }: ToastProps) {
  useEffect(() => {
    if (!show) return;

    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-white rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-3 border border-[#FFDD57]/30 animate-[slideUp_0.3s_ease-out]">
      <span className="text-2xl" role="img" aria-label="coffee">
        ☕
      </span>
      <div>
        <p className="font-semibold text-[#3D2C1E]">
          {message || 'Thank you!'}
        </p>
        <p className="text-sm text-[#8B7355]">
          Your support means the world 💛
        </p>
      </div>
      <button
        onClick={onClose}
        className="ml-4 text-[#8B7355] hover:text-[#3D2C1E] cursor-pointer"
        aria-label="Close"
      >
        ✕
      </button>
    </div>
  );
}
