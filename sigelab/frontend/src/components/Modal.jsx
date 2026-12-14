import { useEffect } from 'react';

export default function Modal({ titulo, onClose, ancho, children }) {
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onClose]);

  return (
    <div className="modal__fondo" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        style={ancho ? { maxWidth: ancho } : undefined}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal__cabecera">
          <h2>{titulo}</h2>
          <button className="modal__cerrar" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
