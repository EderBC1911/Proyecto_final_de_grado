import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import GenerarReporte from './pages/GenerarReporte';
import Horario from './pages/Horario';
import Contacto from './pages/Contacto';
import Credenciales from './pages/Credenciales';
import Home from './pages/Home';
import LaboratorioMapa from './pages/LaboratorioMapa';
import Login from './pages/Login';
import Panel from './pages/Panel';
import ModificarLaboratorio from './pages/ModificarLaboratorio';
import PrestamoNuevo from './pages/PrestamoNuevo';
import Prestamos from './pages/Prestamos';


export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Todo lo de abajo exige sesión iniciada */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="laboratorios/:id" element={<LaboratorioMapa />} />
          <Route path="reportar/:tipo/:id" element={<GenerarReporte />} />
          <Route path="contacto" element={<Contacto />} />

          <Route element={<ProtectedRoute roles={['profesor']} />}>
            <Route path="prestamos" element={<Prestamos />} />
          </Route>
          <Route element={<ProtectedRoute roles={['profesor', 'coordinador']} />}>
            <Route path="prestamos/nuevo" element={<PrestamoNuevo />} />
          </Route>

          <Route element={<ProtectedRoute roles={['practicante', 'coordinador']} />}>
            <Route path="panel" element={<Panel />} />
            <Route path="horario" element={<Horario />} />
            <Route path="modificar" element={<ModificarLaboratorio />} />
          </Route>

          <Route element={<ProtectedRoute roles={['coordinador']} />}>
            <Route path="credenciales" element={<Credenciales />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
