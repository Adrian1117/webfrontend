import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    role: 'paciente',
    dni: '',
    fechaNacimiento: '',
    telefono: '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const { registrar } = useAuth();
  const navigate = useNavigate();

  const esPaciente = form.role === 'paciente';

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    const datosEnvio = esPaciente
      ? { ...form, telefono: form.telefono || undefined }
      : { nombre: form.nombre, apellido: form.apellido, email: form.email, password: form.password, role: form.role };

    const resultado = await registrar(datosEnvio);
    setCargando(false);
    if (resultado.exito) {
      navigate('/dashboard');
    } else {
      setError(resultado.mensaje);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-mark">CO</div>
        <h1 className="auth-title">Crear una cuenta</h1>
        <p className="auth-subtitle">Regístrate para acceder al sistema de gestión.</p>

        {error && <div className="banner banner-error">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="nombre">Nombre</label>
              <input id="nombre" name="nombre" required value={form.nombre} onChange={handleChange} autoComplete="off" />
            </div>
            <div className="field">
              <label htmlFor="apellido">Apellido</label>
              <input id="apellido" name="apellido" required value={form.apellido} onChange={handleChange} autoComplete="off" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} autoComplete="new-email" />
          </div>
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="role">Rol</label>
            <select id="role" name="role" value={form.role} onChange={handleChange}>
              <option value="paciente">Paciente</option>
              <option value="doctor">Doctor</option>
              <option value="recepcionista">Recepcionista</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          {esPaciente && (
            <>
              <div className="banner" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                Como te registras como paciente, necesitamos estos datos para crear tu
                expediente en el centro.
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="dni">DNI</label>
                  <input
                    id="dni"
                    name="dni"
                    required={esPaciente}
                    value={form.dni}
                    onChange={handleChange}
                    autoComplete="off"
                    placeholder="12345678"
                  />
                </div>
                <div className="field">
                  <label htmlFor="fechaNacimiento">Fecha de nacimiento</label>
                  <input
                    id="fechaNacimiento"
                    name="fechaNacimiento"
                    type="date"
                    required={esPaciente}
                    value={form.fechaNacimiento}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="telefono">Teléfono (opcional)</label>
                <input
                  id="telefono"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="+51987654321"
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={cargando}>
            {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <div className="auth-switch">
          ¿Ya tienes cuenta? <Link to="/login"><button type="button">Inicia sesión</button></Link>
        </div>
      </div>
    </div>
  );
}