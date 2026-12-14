import { useState } from 'react';

// Coloca el logo en  frontend/public/logo-unisimon.png
// Si el archivo no existe, muestra el nombre en texto.
export default function Logo() {
  const [falla, setFalla] = useState(false);
  if (falla) return <span className="logo-texto">Universidad Simón Bolívar</span>;
  return (
    <img
      className="logo"
      src="/logo-unisimon.png"
      alt="Universidad Simón Bolívar"
      onError={() => setFalla(true)}
    />
  );
}
