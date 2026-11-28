# Backend — Clon de Slack (API REST + Socket.IO)

> **🚀 Producción:** https://trabajo-final-slack-backend.vercel.app  
> **📖 Swagger UI:** https://trabajo-final-slack-backend.vercel.app/api-docs

Backend robusto para clon de Slack construido con **Node.js + Express 5**, base de datos en **MongoDB (Mongoose)** y comunicación bidireccional en tiempo real con **Socket.IO**. 

Provee un sistema completo de autenticación y autorización (RBAC), gestión de workspaces, membresías, canales, mensajes en tiempo real con soporte de adjuntos y Markdown, mensajería directa privada (DMs), control de lectura, mensajes destacados, búsqueda global y mecanismos de seguridad de nivel de producción (Rate Limiting, Whitelist, Blacklist y Logger de auditoría en base de datos).

---

## 📋 Requisitos previos

- **Node.js** 20.x o superior
- **MongoDB** (instancia local o cluster en MongoDB Atlas)
- **Cuenta de correo SMTP / Gmail** (con *Contraseña de Aplicación* habilitada) para el envío de verificaciones, restablecimiento de contraseña e invitaciones.

---

## 🚀 Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env   # Editar .env con tus credenciales

# 3. Iniciar en modo desarrollo (recarga automática con node --watch)
npm run dev

# 4. Iniciar en modo producción
npm start
```

El servidor iniciará por defecto en `http://localhost:8080`.
La documentación interactiva de **Swagger UI** estará disponible en `http://localhost:8080/api-docs`.

---

## ⚙️ Variables de entorno (`.env`)

Revisa `.env.example` para una plantilla lista para usar.

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `MONGO_URI` | String de conexión a MongoDB (local o Atlas). | *Requerido* |
| `MONGO_DB_NAME` | Nombre de la base de datos MongoDB. | *Requerido* |
| `JWT_SECRET_KEY` | Clave secreta para firmar tokens JWT (auth, reset, invitaciones). | *Requerido* |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token JWT de sesión. | `24h` |
| `PORT` | Puerto de escucha del servidor HTTP. | `8080` |
| `URL_BACKEND` / `BACKEND_URL` | URL pública de la API REST / WebSocket. | `http://localhost:8080` |
| `URL_FRONTEND` / `FRONTEND_URL` | URL pública del cliente web (para enlaces en correos). | `http://localhost:5173` |
| `GMAIL_USER` | Correo electrónico de envío SMTP (Gmail). | *Requerido para emails* |
| `GMAIL_PASSWORD` | Contraseña de aplicación de Google de 16 caracteres. | *Requerido para emails* |
| `WHITELIST_ENABLED` | Habilita el filtrado por lista blanca (`true`/`false`). | `false` |
| `WHITELIST_IPS` | IPs autorizadas (separadas por coma). | Vacío |
| `WHITELIST_ORIGINS` | Orígenes CORS autorizados (separados por coma). | Vacío |
| `WHITELIST_IDENTIFIERS` | IDs de usuario o emails autorizados post-auth. | Vacío |
| `BLACKLIST_IPS` | IPs bloqueadas inmediatamente con `403 Forbidden`. | Vacío |
| `BLACKLIST_IDENTIFIERS` | IDs de usuario o emails denegados con `403`. | Vacío |
| `BLACKLIST_TOKENS` | Tokens JWT revocados manualmente (`401 Unauthorized`). | Vacío |
| `RATE_LIMIT_WINDOW_MS` | Ventana de tiempo para el rate limit global de `/api` (en ms). | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Máximo de peticiones por IP en la ventana global. | `100` |
| `AUTH_RATE_LIMIT_WINDOW_MS` | Ventana de tiempo para endpoints sensibles de auth (en ms). | `900000` (15 min) |
| `AUTH_RATE_LIMIT_MAX` | Máximo de intentos en rutas de auth sensible (`/login`, etc.). | `10` |

---

## 🏗️ Arquitectura y Estructura del Proyecto

El backend sigue un patrón modular por capas: **Ruta → Middleware → Controlador → Servicio → Repositorio → Modelo**.

```text
Backend/
├── Docs/                    # Especificación OpenAPI 3.0 modularizada
│   ├── openapi.js           # Definición base Swagger
│   ├── paths/               # Rutas de OpenAPI (auth, user, workspace, channel, message)
│   └── schemas/             # Schemas reutilizables de datos y respuestas
├── postman/                 # Colección de pruebas de Postman y reporte QA
│   ├── collections/         # Slack Clone API.postman_collection.json
│   ├── environments/        # Entorno QA automatizado
│   └── REPORT.md            # Reporte de testing E2E (61/61 checks pasados)
├── src/
│   ├── main.js              # Entrypoint Express, CORS, Middlewares, Socket.IO
│   ├── Config/              # Conexión a Mongo, Nodemailer y variables de entorno
│   ├── Controllers/         # Capa HTTP: parseo de req y envío de res envelope
│   ├── Middlewares/         # Auth JWT, Roles/Workspace, RateLimit, Blacklist/Whitelist, Logger, Errors
│   ├── Models/              # Esquemas Mongoose (User, WorkSpace, Member, Channel, Message, etc.)
│   ├── Realtime/            # Servidor Socket.IO (rooms, eventos y typing)
│   ├── Repositories/        # Capa de persistencia y consultas a MongoDB
│   ├── Routes/              # Enrutadores Express (Auth, User, Workspace, Channel)
│   ├── Services/            # Lógica de negocio pura y validaciones de dominio
│   └── Utils/               # Utilidades: ServerError, hashing bcrypt, plantillas HTML de email
├── package.json
└── vercel.json              # Configuración para despliegue serverless
```

### Formato de Respuesta Estándar (Envelope JSON)
Todas las respuestas de la API devuelven una estructura consistente:
- **Éxito:** `{ "ok": true, "message": "...", "data": { ... } }`
- **Error:** `{ "ok": false, "message": "..." }`

Los errores de dominio utilizan la clase `ServerError(message, statusCode)` y son interceptados de forma centralizada por `ErrorMiddleware`.

---

## 🛡️ Capa de Seguridad y Middlewares Globales

1. **CORS Dinámico:** Permite `*` por defecto; si se activa `WHITELIST_ORIGINS`, solo permite y refleja orígenes autorizados con soporte para peticiones `OPTIONS` preflight.
2. **Access Control Lists (ACL):** Inspección temprana de IPs y orígenes antes de procesar peticiones, y validación de identificadores de usuario o tokens revocados en rutas protegidas.
3. **Rate Limiting:** Protección contra ataques de fuerza bruta y DDoS con `express-rate-limit`: límite general en `/api` y límite estricto en `/api/auth/login`, `/register`, `/forgot-password`, etc.
4. **Audit Logger:** Middleware que registra metadatos de las peticiones HTTP (método, ruta, IP, status, tiempo de respuesta) en la colección `logs` de MongoDB sin guardar información sensible en el body.
5. **Autenticación JWT:** Valida encabezado `Authorization: Bearer <token>`, decodifica el usuario, verifica su estado activo y adjunta `request.user`.
6. **Workspace & Roles (RBAC):** Middleware que comprueba que el usuario pertenezca al workspace solicitado y posea uno de los roles autorizados (`Owner`, `Admin`, `User`).

---

## 📡 Endpoints de la API REST

Prefijo global: `/api`. Los endpoints protegidos requieren el encabezado:
```http
Authorization: Bearer <token_jwt>
```

### 1. Autenticación (`/api/auth`)

| Método | Ruta | Auth | Descripción |
|---|---|:---:|---|
| `POST` | `/register` | No | Registra un usuario y envía correo con token de verificación |
| `POST` | `/login` | No | Inicia sesión; devuelve token JWT y datos del usuario |
| `GET` | `/verify-email?verification_token=...` | No | Valida el token y activa la cuenta |
| `GET` | `/verify-email/:email/resend` | No | Reenvía correo de verificación (respuesta genérica anti-enumeración) |
| `POST` | `/forgot-password` | No | Solicita restablecimiento de contraseña vía email |
| `POST` | `/reset-password` | No | Actualiza contraseña utilizando el token firmado |

### 2. Usuarios (`/api/user`)

| Método | Ruta | Auth | Descripción |
|---|---|:---:|---|
| `GET` | `/me` | Sí | Obtiene datos del perfil y estado del usuario autenticado |
| `PUT` | `/profile` | Sí | Actualiza `name` y/o `profile_photo` (soporta imagen codificada) |
| `PUT` | `/status` | Sí | Actualiza estado de presencia (`online`, `away`, `offline`, `do not disturb`) |

### 3. Workspaces (`/api/workspace`)

| Método | Ruta | Rol mínimo | Descripción |
|---|---|:---:|---|
| `GET` | `/` | Auth | Lista todos los workspaces a los que pertenece el usuario |
| `POST` | `/` | Auth | Crea workspace (crea `#general` automáticamente y asigna rol `Owner`) |
| `GET` | `/:workspace_id` | Miembro | Obtiene información detallada del workspace |
| `PUT` | `/:workspace_id` | Owner / Admin | Modifica el nombre o descripción del workspace |
| `DELETE` | `/:workspace_id` | Owner | Elimina workspace y todos sus canales, mensajes y miembros en cascada |
| `GET` | `/:workspace_id/members` | Miembro | Lista todos los miembros del workspace con sus perfiles |
| `DELETE` | `/:workspace_id/members/:member_id` | Owner / Admin | Expulsa a un miembro del workspace |
| `PUT` | `/:workspace_id/members/:member_id/role` | Owner / Admin | Cambia el rol de un miembro (`Admin`, `User`) |
| `POST` | `/:workspace_id/invitations` | Owner / Admin | Genera invitación por email y enlace público de invitación |
| `POST` | `/:workspace_id/join` | Auth | Une al usuario al workspace mediante token de invitación o link |
| `GET` | `/:workspace_id/search?q=...` | Miembro | **Búsqueda global** en canales, miembros y mensajes del workspace |
| `GET` | `/:workspace_id/unread` | Miembro | Obtiene contadores de mensajes no leídos por canal y DM |
| `PUT` | `/:workspace_id/reads/:conversation_key` | Miembro | Marca un canal o DM como leído para el usuario |
| `GET` | `/:workspace_id/starred` | Miembro | Obtiene la lista de mensajes destacados por el usuario |
| `POST` | `/:workspace_id/starred/:message_id` | Miembro | Añade un mensaje a la lista de destacados |
| `DELETE` | `/:workspace_id/starred/:message_id` | Miembro | Quita un mensaje de destacados |
| `GET` | `/:workspace_id/activity` | Miembro | Feed de menciones (`@usuario`) y actividad relevante |
| `GET` | `/:workspace_id/direct-messages` | Miembro | Lista conversaciones directas y últimos mensajes |
| `GET` | `/:workspace_id/direct-messages/:user_id` | Miembro | Historial de mensajes directos con otro usuario |
| `POST` | `/:workspace_id/direct-messages/:user_id` | Miembro | Envía un DM (soporta texto y `attachment`) |
| `PUT` | `/:workspace_id/messages/:message_id` | Autor / Admin / Owner | Edita el contenido de un mensaje |
| `DELETE` | `/:workspace_id/messages/:message_id` | Autor / Admin / Owner | Elimina un mensaje |

### 4. Canales (`/api/workspace/:workspace_id/channels`)

| Método | Ruta | Rol mínimo | Descripción |
|---|---|:---:|---|
| `GET` | `/` | Miembro | Lista todos los canales del workspace |
| `POST` | `/` | Miembro | Crea un nuevo canal en el workspace |
| `PUT` | `/:channel_id` | Owner / Admin | Modifica el nombre o configuración del canal |
| `DELETE` | `/:channel_id` | Owner / Admin | Elimina canal y todos sus mensajes (no permite borrar `#general`) |
| `GET` | `/:channel_id/messages` | Miembro | Obtiene el historial de mensajes del canal |
| `POST` | `/:channel_id/messages` | Miembro | Envía un mensaje en el canal (soporta texto y `attachment`) |

---

## ⚡ Tiempo Real (Socket.IO)

El servidor de Socket.IO comparte el mismo listener HTTP de Express. La autenticación se realiza mediante el token JWT en el apretón de manos inicial (`socket.handshake.auth.token`).

### Salas (Rooms)
- `workspace:<workspace_id>`: Sala para todos los miembros activos del workspace.
- `user:<user_id>`: Sala privada individual para entrega dirigida de DMs, alertas y cambios personales.

### Catálogo de Eventos

| Evento | Dirección | Descripción |
|---|---|---|
| `workspace:join` | Cliente → Servidor | El cliente se suscribe a las salas del workspace activo |
| `typing:start` | Cliente → Servidor | Informa que el usuario comenzó a escribir en un canal o DM |
| `typing:stop` | Cliente → Servidor | Informa que el usuario dejó de escribir |
| `message:created` | Servidor → Cliente | Notifica nuevo mensaje en canal o DM recibido |
| `message:updated` | Servidor → Cliente | Notifica edición de mensaje en tiempo real |
| `message:deleted` | Servidor → Cliente | Notifica eliminación de mensaje en tiempo real |
| `channel:created` | Servidor → Cliente | Nuevo canal creado disponible para todos los miembros |
| `channel:updated` | Servidor → Cliente | Notifica modificación de nombre de un canal |
| `channel:deleted` | Servidor → Cliente | Notifica eliminación de canal |
| `workspace:deleted` | Servidor → Cliente | Alerta de eliminación total del workspace a los clientes conectados |
| `workspace:members-changed` | Servidor → Cliente | Notifica unión, expulsión o cambio de roles de miembros |
| `user:status-changed` | Servidor → Cliente | Actualización de estado de presencia de un usuario (`online`, `away`, etc.) |
| `user:profile-changed` | Servidor → Cliente | Actualización de foto o nombre de perfil en tiempo real |

> **Nota:** La API REST es siempre la fuente de verdad persistente en MongoDB. Socket.IO optimiza la experiencia visual y sincronización entre clientes conectados sin necesidad de recargar la página.

---

## 📎 Archivos Adjuntos e Imágenes

- El parser de Express (`express.json({ limit: '6mb' })`) admite payloads con imágenes o archivos adjuntos codificados en base64 de hasta 6 MB.
- Los mensajes guardan opcionalmente el campo `attachment: { name, type, size, data }` para renderizar imágenes y previsualizaciones en el frontend.

---

## 🧪 Testing y Documentación Interactiva

- **Swagger UI:** Navega a `http://localhost:8080/api-docs` para inspeccionar y ejecutar todas las operaciones de la API con esquemas interactivos.
- **Postman:** La suite completa de colecciones y entornos se encuentra en `postman/collections/` y `postman/environments/`.
- **Reporte QA:** Consulta [`postman/REPORT.md`](./postman/REPORT.md) con el informe de 61 pruebas automatizadas E2E superadas con éxito.
