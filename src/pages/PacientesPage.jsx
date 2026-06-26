import { useEffect, useState } from 'react';
import { pacientesService } from '../services/pacientesService';
import { extraerMensajeError } from '../services/api';
import Modal from '../components/Modal';
import { IconPlus } from '../components/Icons';

const FORM_INICIAL = {
  nombre: '',
  apellido: '',
  dni: '',
  fechaNacimiento: '',
  telefono: '',
  email: '',
  direccion: '',
  alergias: '',
};

export default function PacientesPage() {
  const [pacientes, setPacientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  useEffect(() => {
    cargarPacientes();
  }, []);

  async function cargarPacientes() {
    setCargando(true);
    setError('');
    try {
      const { data } = await pacientesService.listar();
      setPacientes(data);
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorForm('');
    setGuardando(true);
    try {
      await pacientesService.crear(form);
      setModalAbierto(false);
      setForm(FORM_INICIAL);
      cargarPacientes();
    } catch (err) {
      setErrorForm(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <div className="page-header-row">
        <div>
          <div className="page-eyebrow">Gestión</div>
          <h1 className="page-title">Pacientes</h1>
          <p className="page-subtitle">Registro y consulta de pacientes del centro.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalAbierto(true)}>
          <IconPlus /> Nuevo paciente
        </button>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      <div className="card">
        {cargando ? (
          <p style={{ color: 'var(--ink-soft)' }}>Cargando pacientes…</p>
        ) : pacientes.length === 0 ? (
          <div className="empty-state">
            <h3>Aún no hay pacientes registrados</h3>
            <p>Usa el botón "Nuevo paciente" para registrar el primero.</p>
          </div>
        ) : (
          <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>DNI</th>
                <th>Correo</th>
                <th>Teléfono</th>
                <th>Alergias</th>
              </tr>
            </thead>
            <tbody>
              {pacientes.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre} {p.apellido}</td>
                  <td>{p.dni}</td>
                  <td>{p.email}</td>
                  <td>{p.telefono || '—'}</td>
                  <td>{p.alergias || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {modalAbierto && (
        <Modal titulo="Registrar paciente" onClose={() => setModalAbierto(false)}>
          {errorForm && <div className="banner banner-error">{errorForm}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label>Nombre</label>
                <input name="nombre" required value={form.nombre} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Apellido</label>
                <input name="apellido" required value={form.apellido} onChange={handleChange} />
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label>DNI</label>
                <input name="dni" required value={form.dni} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Fecha de nacimiento</label>
                <input type="date" name="fechaNacimiento" required value={form.fechaNacimiento} onChange={handleChange} />
              </div>
            </div>
            <div className="field">
              <label>Correo electrónico</label>
              <input type="email" name="email" required value={form.email} onChange={handleChange} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Teléfono</label>
                <input name="telefono" value={form.telefono} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Alergias</label>
                <input name="alergias" value={form.alergias} onChange={handleChange} />
              </div>
            </div>
            <div className="field">
              <label>Dirección</label>
              <input name="direccion" value={form.direccion} onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={guardando}>
              {guardando ? 'Guardando…' : 'Registrar paciente'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
