import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { dashboardService } from '../services/dashboardService';
import { extraerMensajeError } from '../services/api';

const COLORES_ESTADO = {
  programada: '#d97b4f',
  confirmada: '#2d6a5f',
  completada: '#3f7d52',
  cancelada: '#b5453a',
  no_asistio: '#6b6760',
};

export default function DashboardPage() {
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarResumen();
  }, []);

  async function cargarResumen() {
    setCargando(true);
    setError('');
    try {
      const { data } = await dashboardService.resumen();
      setResumen(data);
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  const datosEstado = resumen
    ? Object.entries(resumen.citasPorEstado || {}).map(([estado, valor]) => ({
        name: estado,
        value: valor,
        color: COLORES_ESTADO[estado] || '#6b6760',
      }))
    : [];

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Resumen general</div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Estadísticas agregadas en tiempo real desde pacientes, citas y notificaciones.
        </p>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {cargando ? (
        <p style={{ color: 'var(--ink-soft)' }}>Cargando estadísticas…</p>
      ) : resumen ? (
        <>
          <div className="grid grid-stats" style={{ marginBottom: 24 }}>
            <div className="stat-card">
              <div className="stat-label">Pacientes registrados</div>
              <div className="stat-value">{resumen.totales.pacientes}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Citas totales</div>
              <div className="stat-value">{resumen.totales.citas}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Citas de hoy</div>
              <div className="stat-value">{resumen.totales.citasHoy}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Notificaciones enviadas</div>
              <div className="stat-value">{resumen.totales.notificacionesEnviadas}</div>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="card">
              <div className="card-row">
                <span className="card-title">Citas por estado</span>
              </div>
              {datosEstado.length > 0 ? (
                <div style={{ width: '100%', height: 200 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={datosEstado} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                        {datosEstado.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p style={{ color: 'var(--ink-soft)', fontSize: 13 }}>Aún no hay citas registradas.</p>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {datosEstado.map((d) => (
                  <span key={d.name} className="pill" style={{ background: `${d.color}1a`, color: d.color }}>
                    {d.name.replace('_', ' ')}: {d.value}
                  </span>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-row">
                <span className="card-title">Próximas citas</span>
              </div>
              {resumen.proximasCitas?.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Fecha y hora</th>
                      <th>Tratamiento</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resumen.proximasCitas.map((cita) => (
                      <tr key={cita.id}>
                        <td>{new Date(cita.fechaHora).toLocaleString('es-PE')}</td>
                        <td style={{ textTransform: 'capitalize' }}>{cita.tipoTratamiento?.replace('_', ' ')}</td>
                        <td>
                          <span className="pill pill-neutral">{cita.estado}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <h3>No hay citas próximas</h3>
                  <p>Las citas agendadas a futuro aparecerán aquí.</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
