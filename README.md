# QR Generator - Sistema de Generación de Códigos QR

Sistema completo para la generación de códigos QR con soporte para vCard y URL, incluyendo autenticación de usuarios y gestión de roles.

**Desarrollado por:** Renato Alvarez Ortega  
**Licencia:** MIT (Open Source) - Ver [LICENSE](LICENSE) para más detalles.

## Características

- ✅ Generación de QR para vCard y URL
- ✅ Añadir imagen central a los QR
- ✅ Descarga en formato PNG y SVG
- ✅ Guardado de QR en base de datos SQLite
- ✅ Sistema de autenticación con correo y contraseña
- ✅ Dos tipos de usuarios: Admin y User
- ✅ UI moderna y responsiva

## Estructura del Proyecto

```
qrgen/
├── backend/          # API Node.js + Express
│   ├── database/     # Configuración SQLite
│   ├── middleware/   # Middleware de autenticación
│   ├── routes/       # Rutas de la API
│   └── uploads/      # Imágenes subidas
└── frontend/         # Aplicación Vue.js
    └── src/
        ├── views/    # Vistas principales
        ├── stores/   # Pinia stores
        └── services/ # Servicios API
```

## Instalación

### Backend

```bash
cd backend
npm install
```

Crea un archivo `.env` basado en `.env.example`:

```env
PORT=3000
JWT_SECRET=tu_secreto_jwt_muy_seguro_aqui
NODE_ENV=development
```

### Frontend

```bash
cd frontend
npm install
```

## Ejecución

### Backend

```bash
cd backend
npm run dev
```

El servidor se ejecutará en `http://localhost:3000`

### Frontend

```bash
cd frontend
npm run dev
```

La aplicación se ejecutará en `http://localhost:5173`

## Usuario por Defecto

Al iniciar el sistema por primera vez, se crea automáticamente un usuario administrador:

- **Email:** admin@qrgen.com
- **Contraseña:** admin123

## Tecnologías Utilizadas

### Backend
- Node.js
- Express
- SQLite3
- JWT (jsonwebtoken)
- bcryptjs
- QRCode
- Canvas
- Multer

### Frontend
- Vue.js 3
- Vue Router
- Pinia
- Axios
- Tailwind CSS
- Vite

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/verify` - Verificar token

### QR
- `POST /api/qr/generate` - Generar QR
- `POST /api/qr/save` - Guardar QR
- `GET /api/qr/my-qrs` - Listar QR del usuario
- `POST /api/qr/regenerate/:id` - Regenerar QR guardado

### Usuarios (Solo Admin)
- `POST /api/users` - Crear usuario
- `GET /api/users` - Listar usuarios

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

**Desarrollado por:** Renato Alvarez Ortega

