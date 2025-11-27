# Guía de Instalación - QR Generator

## Requisitos Previos

- Node.js (versión 16 o superior)
- npm (viene con Node.js)

## Pasos de Instalación

### 1. Configurar el Backend

```bash
cd backend
npm install
```

Crear archivo `.env` en la carpeta `backend/`:

```env
PORT=3000
JWT_SECRET=tu_secreto_jwt_muy_seguro_aqui_cambiar_en_produccion
NODE_ENV=development
```

**Importante:** Cambia `JWT_SECRET` por un valor seguro y aleatorio en producción.

### 2. Configurar el Frontend

```bash
cd frontend
npm install
```

### 3. Ejecutar el Sistema

#### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

El backend estará disponible en: `http://localhost:3000`

#### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## Usuario por Defecto

Al iniciar el sistema por primera vez, se crea automáticamente:

- **Email:** admin@qrgen.com
- **Contraseña:** admin123
- **Rol:** Administrador

**¡IMPORTANTE!** Cambia la contraseña del administrador después del primer inicio.

## Estructura de Carpetas

```
qrgen/
├── backend/
│   ├── database/        # Base de datos SQLite (se crea automáticamente)
│   ├── uploads/         # Imágenes subidas (se crea automáticamente)
│   ├── routes/          # Rutas de la API
│   ├── middleware/      # Middleware de autenticación
│   └── server.js        # Servidor principal
└── frontend/
    ├── src/
    │   ├── views/       # Vistas de la aplicación
    │   ├── stores/      # Stores de Pinia
    │   └── services/    # Servicios API
    └── index.html
```

## Solución de Problemas

### Error: "Cannot find module 'canvas'"
En Windows, puede requerir herramientas de compilación. Instala:
- Windows Build Tools: `npm install --global windows-build-tools`
- O usa: `npm install --global node-gyp`

### Error: "Port already in use"
Cambia el puerto en el archivo `.env` del backend o en `vite.config.js` del frontend.

### La base de datos no se crea
Asegúrate de que la carpeta `backend/database/` existe y tiene permisos de escritura.

## Producción

Para producción:

1. Cambia `JWT_SECRET` por un valor seguro
2. Configura variables de entorno apropiadas
3. Ejecuta `npm run build` en el frontend
4. Sirve los archivos estáticos desde el backend o un servidor web
5. Usa un proceso manager como PM2 para el backend

