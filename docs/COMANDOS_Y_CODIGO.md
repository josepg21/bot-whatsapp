#  Comandos y Código - Sesión de Implementación

**Fecha:** 21 de Agosto, 2025  
**Tema:** Implementación de WebSockets para sistema de tickets en tiempo real

---

##  **Instalación de dependencias**

```bash
# Dependencias WebSocket agregadas:
npm install socket.io
npm install socket.io-client
```

**Resultado en package.json:**
```json
{
    "dependencies": {
    "socket.io": "^4.7.2",
    "socket.io-client": "^6.4.0"
  }
}
```

---

##  **Archivos modificados con código completo**

### 1. **api.js** - Versión con WebSockets

```javascript
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // En producción, especifica tu dominio
        methods: ["GET", "POST"]
    }
});
const port = 3001;

// Conexión a la base de datos
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'bot_whatsapp'
});

db.connect((err) => {
    if (err) {
        console.error(' Error al conectar a la base de datos:', err);
    } else {
        console.log('Conectado a la base de datos MariaDB desde la API');
    }
});

app.use(cors());
app.use(bodyParser.json());

/* ----------- RUTAS API ----------- */

// obtener todos los tickets
app.get('/api/tickets', (req, res) => {
  db.query('SELECT * FROM tickets ORDER BY fecha DESC', (err, results) => {
    if (err) {
        console.error('❌ Error al obtener los tickets:', err);
        res.status(500).json({ error: 'Error al obtener tickets' });
    } else {
        res.json(results);
    }
    });
});

// actualizar el estado de un ticket (por ID)
app.put('/api/tickets/:id', (req, res) => {
    const ticketId = req.params.id;
    const { estado, resuelto_por } = req.body;

    // Actualizar en base de datos
    const updateQuery = 'UPDATE tickets SET estado = ?, resuelto_por = ?, fecha_resolucion = ? WHERE id = ?';
    const fechaResolucion = estado === 'resuelto' ? new Date() : null;
    
    db.query(updateQuery, [estado, resuelto_por, fechaResolucion, ticketId], (err, result) => {
        if (err) {
            console.error('❌ Error al actualizar el estado:', err);
            res.status(500).json({ error: 'Error al actualizar estado' });
        } else {
            // Obtener el ticket actualizado
            db.query('SELECT * FROM tickets WHERE id = ?', [ticketId], (err, ticketResult) => {
                if (!err && ticketResult.length > 0) {
                    const ticketActualizado = ticketResult[0];
                    
                    // 🚀 EMITIR actualización en tiempo real
                    io.emit('ticketActualizado', {
                        ticket: ticketActualizado,
                        accion: 'actualizado',
                        timestamp: new Date()
                    });
                    
                    console.log(`🔄 Ticket ${ticketId} actualizado a ${estado} - Notificación enviada`);
                }
            });
            
            res.json({ message: 'Estado actualizado correctamente' });
        }
    });
});

// borrar un ticket (opcional)
app.delete('/api/tickets/:id', (req, res) => {
    const ticketId = req.params.id;

    db.query('DELETE FROM tickets WHERE id = ?', [ticketId], (err, result) => {
        if (err) {
            console.error('❌ Error al eliminar el ticket:', err);
            res.status(500).json({ error: 'Error al eliminar ticket' });
        } else {
            // 🗑️ EMITIR eliminación en tiempo real
            io.emit('ticketEliminado', {
                ticketId: ticketId,
                accion: 'eliminado',
                timestamp: new Date()
            });
            
            console.log(` Ticket ${ticketId} eliminado - Notificación enviada`);
            res.json({ message: 'Ticket eliminado correctamente' });
        }
    });
});

/* ----------- WEBSOCKETS ----------- */

// Manejo de conexiones WebSocket
io.on('connection', (socket) => {
    console.log(` Usuario conectado: ${socket.id}`);
    
    // Enviar estadísticas al conectarse
    db.query('SELECT COUNT(*) as total, SUM(CASE WHEN estado = "pendiente" THEN 1 ELSE 0 END) as pendientes FROM tickets', (err, stats) => {
        if (!err && stats.length > 0) {
            socket.emit('estadisticas', {
                total: stats[0].total,
                pendientes: stats[0].pendientes,
                resueltos: stats[0].total - stats[0].pendientes
            });
        }
    });
    
    // Manejar desconexión
    socket.on('disconnect', () => {
        console.log(` Usuario desconectado: ${socket.id}`);
    });
    
    // Escuchar nuevo ticket desde el bot de WhatsApp
    socket.on('nuevoTicketCreado', (data) => {
        console.log(` Nuevo ticket recibido desde bot:`, data.ticket.id);
        
        // Reenviar a todos los clientes conectados (panel web)
        socket.broadcast.emit('nuevoTicket', data);
        
        // Enviar estadísticas actualizadas
        db.query('SELECT COUNT(*) as total, SUM(CASE WHEN estado = "pendiente" THEN 1 ELSE 0 END) as pendientes FROM tickets', (err, stats) => {
            if (!err && stats.length > 0) {
                io.emit('estadisticasActualizadas', {
                    total: stats[0].total,
                    pendientes: stats[0].pendientes,
                    resueltos: stats[0].total - stats[0].pendientes,
                    timestamp: new Date()
                });
            }
        });
    });
});

/* ----------- INICIAR SERVIDOR ----------- */
server.listen(port, () => {
    console.log(` Servidor con WebSockets ejecutándose en http://localhost:${port}`);
    console.log(` API REST disponible en http://localhost:${port}/api/tickets`);
    console.log(` WebSockets habilitados para tiempo real`);
});
```

### 2. **index.js** - Bot con WebSockets

```javascript
const {
    default: makeWASocket,
    makeCacheableSignalKeyStore,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    DisconnectReason
} = require('@whiskeysockets/baileys')

const P = require('pino')
const qrcode = require('qrcode-terminal')
const mysql = require('mysql2')

// Importar WebSocket para tiempo real
const { io } = require('socket.io-client')

// Conectar a la API con WebSockets
const apiSocket = io('http://localhost:3001')

apiSocket.on('connect', () => {
    console.log(' Bot conectado a WebSocket API para tiempo real')
})

apiSocket.on('disconnect', () => {
    console.log(' Bot desconectado del WebSocket API')
})

//base de datos
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'bot_whatsapp'
})

db.connect((err) => {
    if (err) {
    console.error(' Error al conectar a la base de datos:', err)
    } else {
    console.log('Conectado a la base de datos MariaDB')
    }
})

const startSock = async () => {
    const { state, saveCreds } = await useMultiFileAuthState('./auth')
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
    version,
    auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, P({ level: 'silent' }))
    },
    logger: P({ level: 'silent' }),
    browser: ['iPhone', 'Safari', '16.0']
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr) qrcode.generate(qr, { small: true })

    if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut)
        console.log('Conexión cerrada. Reconectando:', shouldReconnect)
        if (shouldReconnect) startSock()
    }

    if (connection === 'open') {
        console.log(' Conectado a WhatsApp')
    }
    })

    sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text
    const sender = msg.key.remoteJid

    // Solo responder a mensajes privados (ignorar grupos y difusiones, comunidades)
    if (!sender.endsWith('@s.whatsapp.net')) return

    console.log(` ${sender}: ${text}`)

    // Inserta el ticket en la base de datos
    const ticketData = {
        numero: sender,
        mensaje: text,
        estado: 'pendiente',
        fecha: new Date()
    }

    db.query('INSERT INTO tickets SET ?', ticketData, (err, results) => {
        if (err) {
            console.error(' Error al registrar ticket:', err)
        } else {
            const ticketId = results.insertId
            console.log(' Ticket registrado con ID:', ticketId)
            
            // Crear objeto ticket completo para WebSocket
            const ticketCompleto = {
                id: ticketId,
                numero: sender,
                mensaje: text,
                estado: 'pendiente',
                fecha: new Date(),
                resuelto_por: null,
                fecha_resolucion: null
            }
            
            //  EMITIR nuevo ticket en tiempo real
            apiSocket.emit('nuevoTicketCreado', {
                ticket: ticketCompleto,
                accion: 'nuevo',
                timestamp: new Date()
            })
            
            console.log(' Notificación de nuevo ticket enviada vía WebSocket')
        }
    })

    // Respuesta automática básica
    if (text?.toLowerCase() === 'hola') {
        await sock.sendMessage(sender, { text: '¡Hola! Bienvenido a Soporte-HCE, como podemos ayudarte el dia de hoy?:)' })
    } else {
        await sock.sendMessage(sender, { text: 'Tu mensaje ha sido registrado como ticket. Gracias por comunicarte.' })
    }
    })
}

startSock()
```

### 3. **php/tickets.php** - Panel con WebSockets

```html
<?php
session_start();
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Panel de Tickets</title>
    <link rel="stylesheet" href="/public/css/styles_p.css" />
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
    <!-- Socket.IO para tiempo real -->
    <script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
</head>
<body>

    <h2>Lista de Tickets</h2>

    <p>
    Bienvenid@, 
    <?php echo isset($_SESSION['usuario']) ? htmlspecialchars($_SESSION['usuario']) : 'Invitado'; ?> 
    </p>

  <!-- Contadores -->
  <div>
    Total: <span id="contador-total">0</span>
    Pendientes: <span id="contador-pendientes">0</span>
    Resueltos: <span id="contador-resueltos">0</span>
  </div>

  <!-- Controles -->
  <div id="orden-controls" style="margin-bottom: 10px;">
    <label>Ordenar por:
      <select id="orden-select">
        <option value="fecha_desc">Fecha (más reciente)</option>
        <option value="fecha_asc">Fecha (más antigua)</option>
        <option value="estado_asc">Estado:Pendientes</option>
        <option value="estado_desc">Estado:Resueltos</option>
      </select>
    </label>
  </div>

  <button onclick="exportarExcel()">Exportar a Excel</button>

  <!-- Tabla de tickets -->
  <table id="tabla-tickets">
    <thead>
      <tr>
        <th>Número</th>
        <th>Mensaje</th>
        <th>Estado</th>
        <th>Fecha</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody>
      <!-- Tickets cargados dinámicamente -->
    </tbody>
  </table>

  <div id="paginacion" style="margin-top: 20px; text-align: center;"></div>

  <script src="/public/js/script_p.js"></script>

  <!-- Modal para mensaje -->
  <div id="modal-mensaje" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%;
    background-color:rgba(0,0,0,0.5); z-index:9999; align-items:center; justify-content:center;">
    <div style="background:white; padding:20px; border-radius:10px; max-width:600px; width:90%; box-shadow:0 4px 10px rgba(0,0,0,0.3);">
      <h3>Mensaje completo</h3>
      <p id="modal-contenido" style="white-space:pre-wrap; max-height:400px; overflow-y:auto;"></p>
      <div style="text-align:right;">
        <button onclick="document.getElementById('modal-mensaje').style.display='none'">Cerrar</button>
      </div>
    </div>
  </div>

    <!-- JavaScript con variable PHP -->
    <script>
        const usuarioActual = '<?php echo isset($_SESSION["usuario"]) ? $_SESSION["usuario"] : "Invitado"; ?>';
   </script>

    <!-- WebSockets para tiempo real -->
    <script src="/public/js/websockets.js"></script>

</body>
</html>
```

---

##  **Comandos PowerShell ejecutados**

```powershell
# Crear carpeta de backup
New-Item -Path "backup-original" -ItemType Directory -Force

# Ver estructura del proyecto
Get-ChildItem -Path "C:\Christopher\bot-whatsapp" -Recurse -File | Select-Object FullName, Length | Format-Table -AutoSize

# Ver archivos en carpeta específica
Get-ChildItem -Path "C:\Christopher\bot-whatsapp\pages" | Select-Object Name
Get-ChildItem -Path "C:\Christopher\bot-whatsapp\php" | Select-Object Name
Get-ChildItem -Path "C:\Christopher\bot-whatsapp\public" -Recurse | Select-Object FullName, Length

# Verificar backup creado
Get-ChildItem "backup-original" | Select-Object Name, Length

# Comandos para restaurar (cuando sea necesario):
Copy-Item "backup-original/api.js" -Destination "api.js" -Force
Copy-Item "backup-original/index.js" -Destination "index.js" -Force  
Copy-Item "backup-original/tickets.php" -Destination "php/tickets.php" -Force
```

---

##  **Archivos creados durante la sesión**

### Documentación:
- `README.md` - Actualizado con información completa
- `docs/API.md` - Documentación de endpoints
- `docs/DATABASE.md` - Esquema de base de datos  
- `docs/MEJORAS_RECOMENDADAS.md` - Roadmap de mejoras
- `CONTRIBUTING.md` - Guía de contribución
- `.env.example` - Variables de entorno
- `install.sql` - Script de instalación de BD
- `LICENSE` - Licencia MIT
- `.gitignore` - Archivos a ignorar

### Backup:
- `backup-original/api.js` - Versión original sin WebSockets
- `backup-original/index.js` - Bot original
- `backup-original/tickets.php` - Panel original
- `backup-original/RESTAURAR.md` - Instrucciones

### Código nuevo:
- `public/js/websockets.js` - Manejo WebSocket frontend (400+ líneas)

---

##  **Comandos para ejecutar el sistema**

```bash
# Terminal 1: Ejecutar API con WebSockets
node api.js

# Terminal 2: Ejecutar Bot de WhatsApp  
node index.js

# Terminal 3: Servidor web (si usas servidor local)
php -S localhost:8000
# O usar Apache/Nginx configurado
```

### Logs esperados:
```
# API (Terminal 1):
    Servidor con WebSockets ejecutándose en http://localhost:3001
    API REST disponible en http://localhost:3001/api/tickets
    WebSockets habilitados para tiempo real
    Usuario conectado: abc123def456

# Bot (Terminal 2):
    Bot conectado a WebSocket API para tiempo real
    Conectado a la base de datos MariaDB
    Conectado a WhatsApp
    Ticket registrado con ID: 15
    Notificación de nuevo ticket enviada vía WebSocket
```

---

##  **Testing y validación**

### Para probar WebSockets:
1. Abrir panel web en navegador
2. Abrir DevTools (F12) → Console
3. Debería mostrar: " Conectado a WebSocket para tiempo real"
4. Enviar mensaje por WhatsApp al bot
5. Ver ticket aparecer instantáneamente con animación

### Para probar API REST:
```bash
# GET - Obtener tickets
curl -X GET http://localhost:3001/api/tickets

# PUT - Actualizar ticket
curl -X PUT http://localhost:3001/api/tickets/1 \
    -H "Content-Type: application/json" \
    -d '{"estado": "resuelto", "resuelto_por": "Christopher"}'

# DELETE - Eliminar ticket  
curl -X DELETE http://localhost:3001/api/tickets/1
```

---

**Guardado por:** Christopher HCE  
**Fecha:** 21 de Agosto, 2025  
**Duración sesión:** ~2 horas  
**Resultado:**  Sistema WebSocket funcional implementado
