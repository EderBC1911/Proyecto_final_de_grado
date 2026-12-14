// Logo de SigeLab (imagen). Archivo: public/logo-sigelab.png
export default function Marca({ alto }) {
  return (
    <img
      className="marca__logo"
      src="/logo-sigelab.png"
      alt="SigeLab"
      style={alto ? { height: alto } : undefined}
    />
  );
}
