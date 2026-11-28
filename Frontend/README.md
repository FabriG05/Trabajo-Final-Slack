# Frontend — Clon de Slack

> **🚀 Producción:** https://trabajo-final-slack.vercel.app  
> **⚙️ Backend (API):** https://trabajo-final-slack-backend.vercel.app

Frontend moderno, responsivo y de alto rendimiento para el clon de Slack, desarrollado con **React 19**, **Vite** y **React Router**. 

Se conecta con la API REST del backend para operaciones persistentes y utiliza **Socket.IO Client** para garantizar mensajería instantánea, indicadores de escritura en vivo, cambios de presencia y sincronización de canales sin necesidad de recargar la página.

---

## 📋 Requisitos previos

- **Node.js** 20.x o superior
- Instancia del backend en funcionamiento (por defecto en `http://localhost:8080`)

---

## 🚀 Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env   # Verificar que apunte a la URL del backend

# 3. Iniciar servidor de desarrollo (Vite HMR)
npm run dev

# 4. Compilar para producción
npm run build

# 5. Previsualizar compilación de producción localmente
npm run preview

# 6. Ejecutar linter
npm run lint
```

La aplicación estará disponible de forma predeterminada en `http://localhost:5173`.

---

## ⚙️ Variables de entorno (`.env`)

Revisa `.env.example` para una plantilla de configuración.

| Variable | Descripción | Ejemplo local |
|---|---|---|
| `VITE_APP_URL_BACKEND` | URL base del backend REST y Socket.IO (sin barra final) | `http://localhost:8080` |

> ⚠️ **Importante:** En aplicaciones Vite, las variables con prefijo `VITE_*` se integran estáticamente durante el proceso de empaquetado (`npm run build`). Si cambias esta variable en producción, debes volver a compilar y desplegar el proyecto.

---

## 📱 Características y Funcionalidades

### 1. Autenticación y Cuentas
- Registro de nuevos usuarios con verificación de correo obligatoria.
- Inicio de sesión seguro con JWT guardado en almacenamiento local (`localStorage`).
- Recuperación y restablecimiento de contraseña mediante enlaces firmados con expiración.
- Reenvío de correos de verificación con protección contra enumeración de usuarios.
- Protección de rutas con guards: `AuthMiddleware` (rutas autenticadas) y `GuestMiddleware` (login/registro).

### 2. Workspaces y Membresías
- Creación de nuevos espacios de trabajo (el creador adquiere automáticamente el rol de `Owner`).
- Selector visual de workspaces disponibles para el usuario en `/home`.
- Invitación de miembros mediante ingreso de direcciones de correo y generación de enlaces de invitación únicos (`/workspace/:id/join?token=...`).
- Panel de gestión de miembros: modificación de roles (`Owner`, `Admin`, `User`) y expulsión de usuarios.
- Eliminación de workspaces en cascada con diálogo de confirmación modal (`ConfirmDialog`).

### 3. Canales y Mensajería Dinámica
- Navegación fluida entre canales públicos y canales creados por la comunidad.
- Creación y edición de canales con control de permisos según el rol del usuario.
- Protección del canal fundamental `#general` (no eliminable).
- **Formato enriquecido con Markdown:** soporte nativo de negrita (`*texto*`), cursiva (`_texto_`), tachado (`~texto~`), código inline (`` `código` ``), bloques de código y enlaces web clicables.
- **Archivos adjuntos e imágenes:** carga de fotos y archivos con previsualización interactiva y compresión del lado del cliente (`compressPhoto.js`).
- **Edición y eliminación de mensajes** en vivo por sus autores o moderadores con confirmación visual.

### 4. Mensajes Directos (DMs) y Presencia en Vivo
- Conversaciones privadas 1-a-1 entre integrantes de un mismo workspace.
- **Indicador de presencia:** estados `online`, `away`, `offline` y `do not disturb` reflejados con colores y avatares actualizados en tiempo real.
- **Indicador de escritura ("typing..."):** aviso en tiempo real cuando la otra persona está redactando un mensaje.
- **Badges de no leídos:** contadores de mensajes pendientes en canales y chats directos, actualizados dinámicamente y marcados como leídos al abrirlos.

### 5. Productividad y Navegación
- **Búsqueda global (`WorkspaceTopBar`):** buscador integrado que filtra canales, personas y mensajes coincidentes dentro del espacio activo.
- **Mensajes destacados (Starred):** panel lateral para guardar y consultar mensajes clave rápidamente.
- **Feed de actividad y menciones:** sección dedicada a revisar menciones directas (`@usuario`) e interacciones recientes.
- **Diseño 100% responsivo:** adaptabilidad para dispositivos móviles y tablets mediante menú hamburguesa, overlay de navegación y barra lateral colapsable.

---

## 🏗️ Estructura del Proyecto

```text
Frontend/
├── public/                 # Archivos estáticos
├── src/
│   ├── App.jsx             # Definición de rutas del cliente (React Router)
│   ├── Globals.css         # Estilos globales y reset
│   ├── main.jsx            # Entry point de la aplicación React
│   ├── assets/             # Logotipos oficiales, imágenes de mockup e íconos SVG
│   ├── Components/         # Componentes modulares organizados por dominio
│   │   ├── Auth/           # Formularios, tarjetas, campos de login y registro
│   │   ├── Common/         # Modales comunes (ConfirmDialog)
│   │   ├── Home/           # Tarjetas de workspace en pantalla de inicio
│   │   ├── Landing/        # Secciones de la landing page (Hero, Navbar, Features, Footer)
│   │   └── WorkspaceView/  # ChatArea, WorkspaceSidebar, WorkspaceTopBar, WorkspaceNav, Modales
│   ├── Context/            # Gestión de estado global
│   │   ├── SessionContext.jsx    # Estado del usuario logueado, login/logout, perfil
│   │   └── WorkspaceContext.jsx  # Estado activo del workspace, canales, DMs, realtime, typing
│   ├── Hooks/              # Custom hooks reutilizables
│   │   ├── useForm.jsx           # Manejo simplificado de formularios controlados
│   │   ├── useRequest.jsx        # Abstracción de llamadas asíncronas con estados loading/error
│   │   ├── useWorkspaceList.jsx  # Carga y filtrado de workspaces del usuario
│   │   ├── useWorkspaceMembers.jsx # Obtención y actualización de miembros del workspace
│   │   └── useUpdateProfile.jsx  # Actualización de perfil y avatar
│   ├── Middlewares/        # Guards de navegación
│   │   ├── AuthMiddleware.jsx    # Exige sesión activa para acceder
│   │   └── GuestMiddleware.jsx   # Impide el acceso a login/register a usuarios autenticados
│   ├── Screens/            # Pantallas completas asociadas a rutas
│   │   ├── LandingScreen/
│   │   ├── HomeScreen/
│   │   ├── CreateWorkspaceScreen/
│   │   ├── WorkspaceScreen/
│   │   ├── JoinWorkspaceScreen/
│   │   ├── LogInScreen/
│   │   ├── RegisterScreen/
│   │   ├── VerifyEmailScreen/
│   │   ├── ResendEmailVerificationScreen/
│   │   ├── ForgotPasswordScreen/
│   │   ├── ResetPasswordScreen/
│   │   └── PlaceholderScreen/
│   ├── Services/           # Comunicación con la API REST y WebSockets
│   │   ├── AuthService.jsx       # Registro, login, verificación de email y passwords
│   │   ├── WorkSpaceService.jsx  # Operaciones de workspaces, canales, mensajes, búsquedas
│   │   ├── ProfileService.jsx    # Actualización de foto, nombre y presencia
│   │   └── SocketService.js      # Conexión singleton de Socket.IO, suscripción a eventos
│   └── Utils/              # Funciones auxiliares
│       ├── compressPhoto.js          # Compresión y escalado de imágenes en Canvas
│       ├── fileAttachment.js         # Procesamiento y lectura de archivos en base64
│       ├── formatDate.js             # Formateo amigable de marcas de tiempo y fechas
│       ├── renderMessageMarkdown.jsx # Parser ligero de formato Markdown a elementos JSX
│       └── slugify.js                # Normalización de slugs y nombres de canales
├── vercel.json             # Rewrites para routing SPA en producción
├── vite.config.js          # Configuración del bundler Vite y plugins de React
└── package.json
```

---

## 🗺️ Mapa de Rutas de la Aplicación

| Ruta | Acceso | Descripción |
|---|:---:|---|
| `/` | Público | Landing page informativa con características del producto |
| `/login` | Invitado | Inicio de sesión con correo y contraseña |
| `/register` | Invitado | Registro de nuevo usuario |
| `/verify-email` | Público | Verificación de cuenta mediante token URL |
| `/resend-email-verification` | Público | Solicitud de nuevo enlace de activación |
| `/forgot-password` | Público | Solicitud de correo para restablecer contraseña |
| `/reset-password` | Público | Formulario de cambio de contraseña con token |
| `/home` | Autenticado | Panel principal con los workspaces del usuario |
| `/create-workspace` | Autenticado | Formulario para dar de alta un nuevo workspace |
| `/workspace/:workspaceId` | Autenticado | Vista general del espacio de trabajo |
| `/workspace/:workspaceId/channels/:channelId` | Autenticado | Vista del canal activo con chat en tiempo real |
| `/workspace/:workspaceId/join` | Autenticado | Aceptación de invitaciones y enlace directo |
| `/coming-soon` | Público | Pantalla de marcador de posición para futuras integraciones |

---

## 🌐 Despliegue en Producción

La carpeta del frontend incluye el archivo `vercel.json` con la regla de reescritura para Single Page Applications (SPA):

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Para consultar la guía detallada de despliegue y opciones de hosting tanto para el frontend como para el backend persistente, consulta [`DEPLOY-VERCEL.md`](../DEPLOY-VERCEL.md).
