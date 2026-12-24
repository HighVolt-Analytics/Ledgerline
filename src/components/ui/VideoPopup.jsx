import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function VideoPopup({ title, src, poster, onClose }) {
  const isFile = Boolean(src && /\.mp4($|\?)/i.test(src));

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  if (!src) return null;

  return (
    <div className="fh-video-modal" role="presentation" onClick={onClose}>
      <div
        className="fh-video-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="fh-video-modal-close" onClick={onClose} aria-label="Close video">
          <X size={18} strokeWidth={2.2} />
        </button>
        {isFile ? (
          <video key={src} src={src} poster={poster} title={title} controls autoPlay playsInline />
        ) : (
          <iframe
            key={src}
            src={src}
            title={title}
            allow="clipboard-write; fullscreen; autoplay"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
}
