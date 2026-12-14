import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const Ctx = createContext(() => Promise.resolve(false));

// Ventana de confirmación propia (reemplaza al window.confirm del navegador).
//   const confirmar = useConfirmar();
//   if (!(await confirmar({ titulo, mensaje, advertencia, textoOk, tono }))) return;
// tono: 'peligro' (rojo, para borrar) | 'aviso' (ámbar)
export function ConfirmProvider({ children }) {
  const [estado, setEstado] = useState(null);
  const cancelar = useRef(null);

  const confirmar = useCallback((opciones) => new Promise((resolve) => setEstado({ opciones, resolve })), []);
  const cerrar = useCallback((respuesta) => {
    setEstado((e) => { e?.resolve(respuesta); return null; });
  }, []);

  useEffect(() => {
    if (!estado) return undefined;
    cancelar.current?.focus();
    const alTeclear = (e) => { if (e.key === 'Escape') cerrar(false); };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [estado, cerrar]);

  const o = estado?.opciones || {};
  const peligro = (o.tono || 'peligro') === 'peligro';

  return (
    <Ctx.Provider value={confirmar}>
      {children}
      {estado && (
        <div className="modal__fondo confirmar__fondo" onMouseDown={() => cerrar(false)}>
          <div className={`modal confirmar confirmar--${peligro ? 'peligro' : 'aviso'}`} role="alertdialog" aria-modal="true" aria-labelledby="confirmar-titulo" onMouseDown={(e) => e.stopPropagation()}>
            <div className="confirmar__cabecera">
              <span className="confirmar__icono" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3.5 2.8 19.5h18.4L12 3.5z" /><path d="M12 10v4.5M12 17.4h.01" />
                </svg>
              </span>
              <h2 id="confirmar-titulo">{o.titulo || '¿Estás seguro?'}</h2>
            </div>
            <div className="confirmar__cuerpo">
              {o.mensaje && <p className="confirmar__mensaje">{o.mensaje}</p>}
              {o.advertencia && (
                <p className="confirmar__advertencia"><b>Advertencia:</b> {o.advertencia}</p>
              )}
            </div>
            <div className="modal__pie confirmar__pie">
              <button type="button" ref={cancelar} className="btn btn--claro" onClick={() => cerrar(false)}>{o.textoCancelar || 'Cancelar'}</button>
              <button type="button" className={`btn ${peligro ? 'btn--peligro' : 'btn--primario'}`} onClick={() => cerrar(true)}>{o.textoOk || 'Aceptar'}</button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useConfirmar = () => useContext(Ctx);
