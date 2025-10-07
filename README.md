#  Bot WhatsApp con Panel Administrativo

> Sistema integrado que conecta WhatsApp con un panel web para gestión de tickets de soporte.

##  Descripción

Este proyecto combina un bot de WhatsApp desarrollado en Node.js con un panel web administrativo en PHP. Los mensajes recibidos en WhatsApp se convierten automáticamente en tickets que pueden ser gestionados desde una interfaz web moderna.

##  Características

### Bot de WhatsApp
- Conexión automática a WhatsApp Web
- Generación de código QR para autenticación
- Recepción y procesamiento de mensajes
- Conversión automática de mensajes a tickets
- Reconexión automática en caso de desconexión
- Respuestas automáticas personalizables

### Panel Web Administrativo  
- Sistema de autenticación seguro
- Dashboard con métricas de tickets
- Gestión completa de tickets (ver, resolver, eliminar)
- Exportación de tickets a Excel
- Interfaz moderna con Bootstrap
- Sistema multiusuario

### API REST
- Endpoints para gestión de tickets
- Comunicación entre frontend y backend
- Operaciones CRUD completas

##  Tecnologías

- **Backend Bot**: Node.js, Baileys (WhatsApp Web API)
- **Backend Web**: PHP 7.4+
- **Base de datos**: MariaDB/MySQL
- **Frontend**: HTML, CSS, JavaScript, Bootstrap 5
- **API**: Express.js, CORS
- **Autenticación**: Sessions PHP con hash de contraseñas

## Instalación

### Prerrequisitos

- Node.js 16+ 
- PHP 7.4+
- MariaDB/MySQL
- Servidor web (Apache/Nginx) con PHP
- Composer (opcional)

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/bot-whatsapp.git
cd bot-whatsapp
```

### 2. Instalar dependencias de Node.js

```bash
npm install
```

### 3. Configurar la base de datos

```sql
-- Crear la base de datos
CREATE DATABASE bot_whatsapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Crear tabla de usuarios
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de tickets
CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  mensaje TEXT NOT NULL,
  estado ENUM('pendiente', 'resuelto') DEFAULT 'pendiente',
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resuelto_por VARCHAR(100) DEFAULT NULL,
  fecha_resolucion TIMESTAMP NULL
);
```

### 4. Configurar las credenciales

Edita los archivos de configuración con tus credenciales de base de datos:

- `db.php` (para el panel web)
- `index.js` (para el bot)
- `api.js` (para la API)

### 5. Configurar el servidor web

Apunta el documento raíz de tu servidor web a la carpeta del proyecto.

##  Uso

### 1. Iniciar el Bot de WhatsApp

```bash
node index.js
```

Escanea el código QR con WhatsApp Web para conectar el bot.

### 2. Iniciar la API

```bash
node api.js
```

La API estará disponible en `http://localhost:3001`

### 3. Acceder al Panel Web

Visita `http://localhost/tu-proyecto` y crea una cuenta de administrador.

##  Estructura del Proyecto

```
bot-whatsapp/
├── index.js              # Bot principal de WhatsApp
├── api.js                # API REST para gestión de tickets  
├── package.json          # Dependencias de Node.js
├── db.php                # Configuración de base de datos PHP
├── index.php             # Página de login
├── lobby.php             # Dashboard principal
├── login.php             # Procesamiento de login
├── register.php          # Registro de usuarios
├── logout.php            # Cerrar sesión
├── auth/                 # Credenciales de WhatsApp (auto-generado)
├── pages/                # Páginas del dashboard
│   ├── inicio.php
│   ├── tickets.php  
│   ├── contactos.php
│   └── sedes.php
├── php/                  # Scripts PHP específicos
│   ├── tickets.php          # Interfaz principal de tickets
│   └── resolver_ticket.php  # Lógica de resolución
├── public/               # Recursos estáticos
│   ├── css/
│   └── js/
└── node_modules/         # Dependencias (auto-generado)
```

##  Configuración Avanzada

### Variables de Entorno

Crea un archivo `.env` para configuraciones sensibles:

```env
# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=bot_whatsapp

# API
API_PORT=3001

# Aplicación
APP_URL=http://localhost
DEBUG=true
```

### Personalización del Bot

En `index.js` puedes modificar:

- Mensajes de respuesta automática
- Filtros de números permitidos
- Comportamiento de reconexión
- Formato de tickets

##  API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/tickets` | Obtener todos los tickets |
| PUT | `/api/tickets/:id` | Actualizar estado de ticket |
| DELETE | `/api/tickets/:id` | Eliminar ticket |

Ver [documentación completa de la API](docs/API.md) para más detalles.

##  Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

Ver [CONTRIBUTING.md](CONTRIBUTING.md) para más detalles.

##  Problemas Conocidos

- [ ] El bot puede desconectarse después de períodos largos de inactividad
- [ ] Algunos mensajes con caracteres especiales pueden no procesarse correctamente
- [ ] La autenticación de WhatsApp expira cada ~2 semanas

##  Roadmap

- [ ] Migración a TypeScript
- [ ] Implementar WebSockets para actualizaciones en tiempo real
- [ ] Sistema de roles y permisos
- [ ] Integración con más plataformas (Telegram, Discord)
- [ ] Dashboard con métricas avanzadas
- [ ] Notificaciones push
- [ ] API para webhooks externos

##  Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más información.

##  Autor

**Christopher HCE**
- GitHub: [@tu-usuario](https://github.com/tu-usuario)

##  Agradecimientos

- [Baileys](https://github.com/WhiskeySockets/Baileys) - Librería de WhatsApp Web API
- [Bootstrap](https://getbootstrap.com/) - Framework CSS
- [Express.js](https://expressjs.com/) - Framework web para Node.js

---

PROYECTO AUN EN DESARROLLO!
