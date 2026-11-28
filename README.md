# 💬 Slack Clone — Full Stack Chat & Workspace Platform

Plataforma colaborativa en tiempo real inspirada en **Slack**, desarrollada con arquitectura full-stack moderna: frontend responsivo en **React 19 + Vite** y backend en **Node.js (Express 5)** con base de datos **MongoDB** y comunicación bidireccional mediante **Socket.IO**.

---

## 🌟 Características Principales

- 🔐 **Autenticación y Seguridad Integral:**
  - Registro con verificación de correo obligatoria vía SMTP (Nodemailer).
  - Inicio de sesión con autenticación basada en tokens JWT.
  - Flujo seguro de recuperación y restablecimiento de contraseña.
  - Protección avanzada de la API: Rate Limiting configurable, listas blancas/negras (IPs, orígenes, identificadores, tokens) y registro de auditoría en base de datos.
  - Control de acceso basado en roles (**RBAC**): `Owner`, `Admin` y `User`.

- 🏢 **Gestión de Espacios de Trabajo (Workspaces):**
  - Creación, personalización y eliminación de espacios en cascada.
  - Asignación de roles y expulsión de miembros por administradores/propietarios.
  - Sistema dual de invitaciones: envío de correos directos y enlaces públicos de invitación con tokens temporales.

- 💬 **Canales y Mensajería Dinámica:**
  - Creación y edición de canales temáticos, con protección del canal raíz `#general`.
  - **Formato Markdown enriquecido:** negrita (`*texto*`), cursiva (`_texto_`), tachado (`~texto~`), fragmentos de código inline (`` `código` ``), bloques de código y detección automática de enlaces.
  - **Archivos adjuntos e imágenes:** compresión y envío de imágenes y archivos de hasta 6 MB.
  - Edición y eliminación de mensajes propios en tiempo real.

- ✉️ **Mensajería Directa (DMs) y Presencia:**
  - Chats privados individuales entre cualquier miembro del workspace.
  - Estados de presencia en vivo: `online`, `away`, `offline` y `do not disturb`.
  - Indicadores de escritura en tiempo real (*"X está escribiendo..."*).
  - Marcadores de mensajes no leídos (badges) calculados por conversación.

- 🔍 **Búsqueda Global y Organización:**
  - Barra de búsqueda unificada para localizar canales, miembros y mensajes en todo el workspace.
  - Mensajes destacados (Starred) para acceso rápido a información relevante.
  - Panel de actividad con notificaciones de menciones directas (`@usuario`).

- 📱 **Diseño Responsivo y Experiencia de Usuario:**
  - Interfaz gráfica fiel a la experiencia de Slack.
  - Diseño adaptable a dispositivos móviles, tablets y monitores de escritorio con menú lateral replegable.

---

## 🔗 Despliegue en Producción

| Servicio | URL |
|---|---|
| 🌐 **Frontend (Web)** | https://trabajo-final-slack.vercel.app |
| ⚙️ **Backend (API)** | https://trabajo-final-slack-backend.vercel.app |
| 📖 **Swagger UI (API Docs)** | https://trabajo-final-slack-backend.vercel.app/api-docs |

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 19, React Router 7, Vite 8, Socket.IO Client, CSS3 modular responsivo |
| **Backend** | Node.js 20+, Express 5, MongoDB / Mongoose 9, Socket.IO 4, JWT, Bcrypt |
| **Servicios / Utilidades** | Nodemailer (SMTP/Gmail), Express Rate Limit, Swagger UI, Canvas API (compresión) |
| **Documentación & QA** | OpenAPI 3.0 / Swagger, Postman Collections, Reportes de pruebas E2E |

---

## 📂 Estructura del Repositorio

```text
.
├── Backend/                 # Servidor de API REST y WebSocket
│   ├── Docs/                # Especificación Swagger / OpenAPI 3.0
│   ├── postman/             # Colecciones de pruebas automatizadas y REPORT.md
│   ├── src/                 # Código fuente (Config, Controllers, Middlewares, Models, Realtime, Routes, Services)
│   ├── .env.example         # Plantilla de variables de entorno del backend
│   ├── package.json         # Dependencias y scripts del backend
│   ├── README.md            # Documentación exhaustiva del backend y endpoints
│   └── vercel.json          # Configuración de despliegue serverless
├── Frontend/                # Aplicación cliente Single Page Application (SPA)
│   ├── src/                 # Código fuente (Components, Context, Hooks, Screens, Services, Utils)
│   ├── .env.example         # Plantilla de variables de entorno del frontend
│   ├── package.json         # Dependencias y scripts del frontend
│   ├── README.md            # Documentación exhaustiva del frontend y vistas
│   ├── vercel.json          # Rewrites para ruteo SPA en producción
│   └── vite.config.js       # Configuración de Vite
├── DEPLOY-VERCEL.md         # Manual paso a paso de despliegue y compatibilidad con WebSockets
└── README.md                # Documento principal del proyecto
```

---

## ⚡ Inicio Rápido en Entorno Local

### 1. Clonar el repositorio
```bash
git clone <URL_DEL_REPOSITORIO>
cd Slack
```

### 2. Configurar y arrancar el Backend
```bash
cd Backend

# Copiar plantilla de variables y editar con tus credenciales (MongoDB, JWT, Gmail)
cp .env.example .env

# Instalar dependencias
npm install

# Iniciar servidor en modo desarrollo
npm run dev
```
> El backend quedará activo en `http://localhost:8080`.  
> Puedes consultar la documentación interactiva de la API en `http://localhost:8080/api-docs`.

### 3. Configurar y arrancar el Frontend
En una nueva terminal:
```bash
cd Frontend

# Copiar plantilla de variables
cp .env.example .env

# Instalar dependencias
npm install

# Iniciar cliente web en modo desarrollo
npm run dev
```
> El cliente web abrirá en `http://localhost:5173`.

---

## 📖 Documentación Detallada

Para guías específicas, parámetros y especificaciones técnicas:

- 📘 **[Documentación del Backend](./Backend/README.md):** Manual completo de la API REST, catálogo de eventos de Socket.IO, variables de entorno, seguridad, middlewares y esquemas.
- 📙 **[Documentación del Frontend](./Frontend/README.md):** Arquitectura de componentes, estados globales (Context API), catálogo de rutas, hooks y servicios.
- 🚀 **[Guía de Despliegue en Producción](./DEPLOY-VERCEL.md):** Estrategias recomendadas de despliegue (Frontend en Vercel + Backend en Render/Railway/Fly con WebSockets persistentes) y alternativas serverless.
- 🧪 **[Reporte de Pruebas QA](./Backend/postman/REPORT.md):** Resultados de las 61 pruebas automatizadas E2E de la API.
