// Avisos del sistema (esquina de la pantalla / centro de notificaciones del equipo o celular).
// El permiso es uno solo por navegador: al activarlo desde la campana sirve para préstamos y aperturas.
export const soportaAvisos = () => typeof window !== 'undefined' && 'Notification' in window && window.isSecureContext;

export function avisarEquipo(titulo, cuerpo, tag, alHacerClic) {
  if (!soportaAvisos() || Notification.permission !== 'granted') return;
  try {
    const n = new Notification(titulo, { body: cuerpo, tag, icon: '/logo-unisimon.png', requireInteraction: false });
    n.onclick = () => { window.focus(); if (alHacerClic) alHacerClic(); n.close(); };
  } catch { /* algunos móviles solo permiten avisos desde un service worker */ }
}
