import { useEffect, useState } from 'react';
import { historialService } from '../services/historialService';
import { pacientesService } from '../services/pacientesService';
import { extraerMensajeError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { IconPlus } from '../components/Icons';

const FORM_INICIAL = {
  pacienteId: '',
  doctorId: '',
  fechaConsulta: '',
  diagnostico: '',
  tratamientoRealizado: '',
  observaciones: '',
  medicamentosPrescritos: '',
};

export default function HistorialPage() {
  const { usuario } = useAuth();
  const esPaciente = usuario?.role === 'paciente';

  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(esPaciente ? usuario.pacienteId : '');
  const [pacientes, setPacientes] = useState([]);
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  useEffect(() => {
    if (!esPaciente) cargarPacientes();
    if (pacienteSeleccionado) cargarHistorial(pacienteSeleccionado);
  }, []);

  async function cargarPacientes() {
    try {
      const { data } = await pacientesService.listar();
      setPacientes(data);
    } catch (err) {
      // el selector simplemente queda vacio
    }
  }

  async function cargarHistorial(pacienteId) {
    setCargando(true);
    setError('');
    try {
      const { data } = await historialService.porPaciente(pacienteId);
      setRegistros(data);
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  function handleSeleccionPaciente(e) {
    const id = e.target.value;
    setPacienteSeleccionado(id);
    if (id) cargarHistorial(id);
    else setRegistros([]);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function abrirModalNuevo() {
    setForm({ ...FORM_INICIAL, pacienteId: pacienteSeleccionado });
    setModalAbierto(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorForm('');
    setGuardando(true);
    try {
      await historialService.crear(form);
      setModalAbierto(false);
      cargarHistorial(form.pacienteId);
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
          <div className="page-eyebrow">Datos clínicos</div>
          <h1 className="page-title">Historial clínico</h1>
          <p className="page-subtitle">
            Diagnósticos, tratamientos y observaciones. Los datos sensibles se almacenan cifrados.
          </p>
        </div>
        {!esPaciente && pacienteSeleccionado && (
          <button className="btn btn-primary" onClick={abrirModalNuevo}>
            <IconPlus /> Nuevo registro
          </button>
        )}
      </div>

      {!esPaciente && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="field" style={{ marginBottom: 0, maxWidth: 360 }}>
            <label>Selecciona un paciente</label>
            <select value={pacienteSeleccionado} onChange={handleSeleccionPaciente}>
              <option value="">— Elige un paciente —</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre} {p.apellido} — {p.dni}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {error && <div className="banner banner-error">{error}</div>}

      {pacienteSeleccionado ? (
        <div className="card">
          {cargando ? (
            <p style={{ color: 'var(--ink-soft)' }}>Cargando historial…</p>
          ) : registros.length === 0 ? (
            <div className="empty-state">
              <h3>Sin registros clínicos</h3>
              <p>Este paciente todavía no tiene historial registrado.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {registros.map((r) => (
                <div key={r.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>
                      {new Date(r.fechaConsulta).toLocaleDateString('es-PE', { dateStyle: 'long' })}
                    </strong>
                  </div>
                  <p style={{ margin: '4px 0', fontSize: 14 }}><strong>Diagnóstico:</strong> {r.diagnostico}</p>
                  <p style={{ margin: '4px 0', fontSize: 14 }}><strong>Tratamiento:</strong> {r.tratamientoRealizado}</p>
                  {r.observaciones && <p style={{ margin: '4px 0', fontSize: 14 }}><strong>Observaciones:</strong> {r.observaciones}</p>}
                  {r.medicamentosPrescritos && <p style={{ margin: '4px 0', fontSize: 14 }}><strong>Medicamentos:</strong> {r.medicamentosPrescritos}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        !esPaciente && (
          <div className="card">
            <div className="empty-state">
              <h3>Selecciona un paciente</h3>
              <p>Elige un paciente arriba para ver su historial clínico.</p>
            </div>
          </div>
        )
      )}

      {modalAbierto && (
        <Modal titulo="Nuevo registro clínico" onClose={() => setModalAbierto(false)}>
          {errorForm && <div className="banner banner-error">{errorForm}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>ID del doctor (UUID)</label>
              <input name="doctorId" required value={form.doctorId} onChange={handleChange} placeholder="UUID del usuario con rol doctor" />
            </div>
            <div className="field">
              <label>Fecha de consulta</label>
              <input type="date" name="fechaConsulta" required value={form.fechaConsulta} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Diagnóstico</label>
              <textarea name="diagnostico" rows={2} required value={form.diagnostico} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Tratamiento realizado</label>
              <textarea name="tratamientoRealizado" rows={2} required value={form.tratamientoRealizado} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Observaciones (opcional)</label>
              <textarea name="observaciones" rows={2} value={form.observaciones} onChange={handleChange} />
            </div>
            <div className="field">
              <label>Medicamentos prescritos (opcional)</label>
              <input name="medicamentosPrescritos" value={form.medicamentosPrescritos} onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar registro'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
