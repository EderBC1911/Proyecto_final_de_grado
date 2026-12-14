// Iconos sencillos del mapa. Usan currentColor para cambiar de color según el estado.

export function IconoPC() {
  return (
    <svg className="icono icono--pc" viewBox="0 0 48 44" aria-hidden="true">
      <rect x="3" y="2" width="42" height="29" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <path d="M15 41h18M24 31v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function IconoElemento({ tipo }) {
  switch (tipo) {
    case 'aire_acondicionado':
      return (
        <svg className="icono icono--aire" viewBox="0 0 80 34" aria-hidden="true">
          <rect x="2" y="2" width="76" height="26" rx="5" fill="#fff" stroke="currentColor" strokeWidth="3" />
          <path d="M10 14h60M10 21h60" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'proyector':
      return (
        <svg className="icono icono--proyector" viewBox="0 0 80 36" aria-hidden="true">
          <rect x="2" y="4" width="76" height="28" rx="8" fill="#fff" stroke="currentColor" strokeWidth="3" />
          <circle cx="24" cy="18" r="9" fill="currentColor" />
          <path d="M44 13h26M44 18h26M44 23h26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'cortina_sol':
    case 'cortina_proyector':
      return (
        <svg className="icono icono--cortina" viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="240" height="6" rx="2" fill="currentColor" />
          <rect x="8" y="6" width="224" height="22" fill="#fff" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'luz':
      return (
        <svg className="icono icono--luz" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="16" r="10" fill="#fff" stroke="currentColor" strokeWidth="3" />
          <path d="M15 29h10M16 34h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M20 1v3M6 6l2 2M34 6l-2 2M3 16h3M34 16h3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

// Iconos de los componentes de hardware del formulario de reporte
export function IconoComponente({ clave, portatil = false }) {
  const p = { stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };
  if (portatil) {
    switch (clave) {
      case 'pantalla':   // tapa del portátil: pantalla con cámara
        return (
          <svg className="icono-comp" viewBox="0 0 48 44" aria-hidden="true">
            <rect x="4" y="3" width="40" height="32" rx="4" {...p} /><circle cx="24" cy="8" r="1.2" fill="currentColor" stroke="currentColor" strokeWidth="1" /><path d="M16 41h16" {...p} />
          </svg>
        );
      case 'teclado':    // base del portátil vista desde arriba: filas de teclas
        return (
          <svg className="icono-comp" viewBox="0 0 56 40" aria-hidden="true">
            <path d="M12 4h32l10 32H2z" {...p} /><path d="M14 12h28M11 20h34M9 28h38M20 28h16" {...p} strokeDasharray="0.1 6" /><path d="M20 34h16" {...p} />
          </svg>
        );
      case 'raton':      // touchpad: panel con zona de clic
        return (
          <svg className="icono-comp" viewBox="0 0 48 40" aria-hidden="true">
            <rect x="4" y="3" width="40" height="34" rx="6" {...p} /><path d="M4 27h40M24 27v10" {...p} />
          </svg>
        );
      case 'torre':      // componentes internos: chip
        return (
          <svg className="icono-comp" viewBox="0 0 48 48" aria-hidden="true">
            <rect x="12" y="12" width="24" height="24" rx="3" {...p} /><rect x="19" y="19" width="10" height="10" rx="1.5" {...p} />
            <path d="M18 4v8M24 4v8M30 4v8M18 36v8M24 36v8M30 36v8M4 18h8M4 24h8M4 30h8M36 18h8M36 24h8M36 30h8" {...p} strokeWidth="2.6" />
          </svg>
        );
      default: break;
    }
  }
  switch (clave) {
    case 'pantalla':
      return (
        <svg className="icono-comp" viewBox="0 0 48 44" aria-hidden="true">
          <rect x="3" y="3" width="42" height="28" rx="3" {...p} /><path d="M16 41h16M24 31v10" {...p} />
        </svg>
      );
    case 'teclado':
      return (
        <svg className="icono-comp" viewBox="0 0 56 36" aria-hidden="true">
          <rect x="2" y="6" width="52" height="26" rx="4" {...p} /><path d="M10 15h4M21 15h4M32 15h4M43 15h3M13 24h30" {...p} />
        </svg>
      );
    case 'raton':
      return (
        <svg className="icono-comp" viewBox="0 0 36 52" aria-hidden="true">
          <rect x="6" y="16" width="24" height="33" rx="12" {...p} /><path d="M18 16v10M18 16V5h8" {...p} />
        </svg>
      );
    case 'torre':
      return (
        <svg className="icono-comp" viewBox="0 0 32 52" aria-hidden="true">
          <rect x="4" y="2" width="24" height="48" rx="3" {...p} /><path d="M10 12h12M10 19h12M16 41h.01" {...p} />
        </svg>
      );
    case 'internet':
      return (
        <svg className="icono-comp" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" {...p} /><ellipse cx="24" cy="24" rx="9" ry="20" {...p} /><path d="M4 24h40M8 14h32M8 34h32" {...p} />
        </svg>
      );
    default:
      return null;
  }
}

export function IconoOjo() {
  return (
    <svg viewBox="0 0 32 20" width="18" height="12" aria-hidden="true">
      <path d="M2 10C6 3 11 1 16 1s10 2 14 9c-4 7-9 9-14 9S6 17 2 10z" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="16" cy="10" r="4.5" fill="currentColor" />
    </svg>
  );
}

export function IconoLapiz() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
    </svg>
  );
}

export function IconoBasura() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
    </svg>
  );
}

export function IconoPortatil() {
  return (
    <svg className="icono icono--portatil" viewBox="0 0 60 44" aria-hidden="true">
      <rect x="9" y="3" width="42" height="28" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <path d="M2 38h56l-5 -7H7z" fill="#fff" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M25 35h10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// Laboratorio completo: una fila de computadores sobre la mesa
export function IconoLaboratorio() {
  const monitor = (x) => (
    <g key={x}>
      <rect x={x} y="6" width="15" height="12" rx="2" fill="#fff" stroke="currentColor" strokeWidth="2.6" />
      <path d={`M${x + 7.5} 18v6M${x + 3} 24h9`} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
  return (
    <svg className="icono icono--laboratorio" viewBox="0 0 60 44" aria-hidden="true">
      {[3, 22.5, 42].map(monitor)}
      <path d="M2 31h56M8 31v10M52 31v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
