# Frontend — Sistema Web Centro Odontológico

Interfaz web en React (Vite) que consume el **API Gateway** del sistema de microservicios.
Incluye login/registro, gestión de pacientes, agenda de citas, historial clínico, dashboard
estadístico y un chat con el asistente virtual.

---

## Requisito previo

**El backend (microservicios + API Gateway) debe estar corriendo antes de usar este frontend.**
Si todavía no lo tienes levantado, ve a la carpeta del backend (`odontologico-app`) y ejecuta:
```bash
docker-compose up
```
El gateway debe responder en `http://localhost:3000`.

---

## Instalación y ejecución

### Paso 1 — Instalar dependencias
Desde esta carpeta (`odontologico-frontend`):
```bash
npm install
```

### Paso 2 — Verificar el archivo `.env`
Ya viene creado a partir de `.env.example`. Por defecto apunta al gateway en `localhost:3000`:
```
VITE_GATEWAY_URL=http://localhost:3000/api
```
Si tu backend corre en otro puerto o dirección, ajusta este valor.

### Paso 3 — Levantar el frontend en modo desarrollo
```bash
npm run dev
```
Abre tu navegador en la URL que te indique la terminal (normalmente `http://localhost:5173`).

---

## Primer uso

1. Entra a `http://localhost:5173/register`
2. Crea una cuenta con rol **admin** la primera vez (necesitas un admin para registrar pacientes
   y ver el dashboard completo)
3. Inicia sesión
4. Desde el menú lateral:
   - **Pacientes** → registra al menos uno
   - **Citas** → agenda una cita (necesitas el UUID de un doctor — créalo registrando otra
     cuenta con rol "doctor" y copiando su `id` desde la base de datos o desde la respuesta
     del registro)
   - **Historial clínico** → selecciona un paciente y registra un diagnóstico
   - **Dashboard** → verás las estadísticas agregadas
   - **Asistente virtual** → conversa con el chatbot (funciona con cualquier rol, incluido paciente)

---

## Construir para producción

```bash
npm run build
```
Esto genera la carpeta `dist/` con los archivos estáticos listos para desplegar
(puedes servirlos con cualquier servidor estático, o con Nginx si los integras al
`docker-compose.yml` del backend).

---

## Estructura

```
src/
├── components/      # Layout, rutas protegidas, modal, iconos
├── context/         # Contexto de autenticación (sesión global)
├── pages/           # Login, Registro, Dashboard, Pacientes, Citas, Historial, Chatbot
├── services/        # Cliente HTTP (axios) por dominio, todo vía el API Gateway
├── App.jsx          # Enrutamiento principal
└── index.css        # Sistema de diseño (variables, componentes)
```
