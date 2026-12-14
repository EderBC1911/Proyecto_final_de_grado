// Pantalla provisional para las secciones que se construyen en las siguientes partes
export default function Pronto({ titulo }) {
  return (
    <section className="panel panel--centro">
      <h1 className="panel__titulo">{titulo}</h1>
      <p className="vacio">Esta sección se construye en la siguiente parte.</p>
    </section>
  );
}
