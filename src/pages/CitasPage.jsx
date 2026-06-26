import { useEffect, useState } from 'react';
import { citasService } from '../services/citasService';
import { pacientesService } from '../services/pacientesService';
import { extraerMensajeError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { IconPlus } from '../components/Icons';

const TIPOS_TRATAMIENTO = [
  'consulta_general',
  'limpieza',
  'ortodoncia',
  'endodoncia',
  'extraccion',
  'blanqueamiento',
  'otro',
];

const ESTADO_PILL = {
  programada: 'pill-warning',
  confirmada: 'pill-success',
  completada: 'pill-success',
  cancelada: 'pill-danger',
  no_asistio: 'pill-neutral',
};

const FORM_INICIAL = {
  pacienteId: '',
  doctorId: '',
  doctorNombre: '',
  fechaHora: '',
  tipoTratamiento: 'consulta_general',
  notas: '',
};

export default function CitasPage() {
  const { usuario } = useAuth();
  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  const puedeGestionar = ['admin', 'recepcionista', 'doctor'].includes(usuario?.role);

  useEffect(() => {
    cargarCitas();
    if (puedeGestionar) cargarPacientes();
  }, []);

  async function cargarCitas() {
    setCargando(true);
    setError('');
    try {
      const { data } = usuario?.role === 'paciente'
        ? await citasService.porPaciente(usuario.pacienteId)
        : await citasService.listar();
      setCitas(data);
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  async function cargarPacientes() {
    try {
      const { data } = await pacientesService.listar();
      setPacientes(data);
    } catch (err) {
      // si falla, el select de pacientes queda vacio pero no bloquea la pagina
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
      const pacienteIdFinal = puedeGestionar ? form.pacienteId : usuario?.pacienteId;
      await citasService.crear({
        ...form,
        pacienteId: pacienteIdFinal,
        fechaHora: new Date(form.fechaHora).toISOString(),
      });
      setModalAbierto(false);
      setForm(FORM_INICIAL);
      cargarCitas();
    } catch (err) {
      setErrorForm(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(citaId, estado) {
    try {
      await citasService.actualizar(citaId, { estado });
      cargarCitas();
    } catch (err) {
      setError(extraerMensajeError(err));
    }
  }

  return (
    <div>
      <div className="page-header-row">
        <div>
          <div className="page-eyebrow">Agenda</div>
          <h1 className="page-title">Citas</h1>
          <p className="page-subtitle">
            {usuario?.role === 'paciente' ? 'Tus citas agendadas.' : 'Agendamiento y seguimiento de citas.'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalAbierto(true)}>
          <IconPlus /> Agendar cita
        </button>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      <div className="card">
        {cargando ? (
          <p style={{ color: 'var(--ink-soft)' }}>Cargando citas…</p>
        ) : citas.length === 0 ? (
          <div className="empty-state">
            <h3>No hay citas registradas</h3>
            <p>Usa el botón "Agendar cita" para crear la primera.</p>
          </div>
        ) : (
          <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Tratamiento</th>
                <th>Doctor</th>
                <th>Estado</th>
                {puedeGestionar && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {citas.map((cita) => (
                <tr key={cita.id}>
                  <td>{new Date(cita.fechaHora).toLocaleString('es-PE')}</td>
                  <td style={{ textTransform: 'capitalize' }}>{cita.tipoTratamiento?.replace('_', ' ')}</td>
                  <td>{cita.doctorNombre || '—'}</td>
                  <td>
                    <span className={`pill ${ESTADO_PILL[cita.estado] || 'pill-neutral'}`}>{cita.estado}</span>
                  </td>
                  {puedeGestionar && (
                    <td>
                      {cita.estado === 'programada' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => cambiarEstado(cita.id, 'confirmada')}>
                            Confirmar
                          </button>
                          <button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => cambiarEstado(cita.id, 'cancelada')}>
                            Cancelar
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {modalAbierto && (
        <Modal titulo="Agendar nueva cita" onClose={() => setModalAbierto(false)}>
          {errorForm && <div className="banner banner-error">{errorForm}</div>}
          <form onSubmit={handleSubmit}>
            {puedeGestionar ? (
              <div className="field">
                <label>Paciente</label>
                <select name="pacienteId" required value={form.pacienteId} onChange={handleChange}>
                  <option value="">Selecciona un paciente</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre} {p.apellido} — {p.dni}</option>
                  ))}
                </select>
              </div>
            ) : !usuario?.pacienteId ? (
              <div className="banner banner-error">
                Tu cuenta no tiene un registro de paciente vinculado. Contacta a recepción para
                completar tu registro antes de agendar una cita.
              </div>
            ) : null}

            <div className="field">
              <label>ID del doctor (UUID)</label>
              <input
                name="doctorId"
                required
                value={form.doctorId}
                onChange={handleChange}
                placeholder="UUID del usuario con rol doctor"
              />
            </div>
            <div className="field">
              <label>Nombre del doctor</label>
              <input name="doctorNombre" value={form.doctorNombre} onChange={handleChange} placeholder="Dr. Carlos Mendoza" />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Fecha y hora</label>
                <input type="datetime-local" name="fechaHora" required value={form.fechaHora} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Tratamiento</label>
                <select name="tipoTratamiento" value={form.tipoTratamiento} onChange={handleChange}>
                  {TIPOS_TRATAMIENTO.map((t) => (
                    <option key={t} value={t}>{t.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Notas (opcional)</label>
              <textarea name="notas" rows={2} value={form.notas} onChange={handleChange} />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={guardando || (!puedeGestionar && !usuario?.pacienteId)}
            >
              {guardando ? 'Agendando…' : 'Agendar cita'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
