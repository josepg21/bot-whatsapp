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

// Conexión a la base de datos-Mariadb(actualizar a futuro)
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
        console.error(' Error al obtener los tickets:', err);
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
            console.error(' Error al actualizar el estado:', err);
            res.status(500).json({ error: 'Error al actualizar estado' });
        } else {
            // Obtener el ticket actualizado
            db.query('SELECT * FROM tickets WHERE id = ?', [ticketId], (err, ticketResult) => {
                if (!err && ticketResult.length > 0) {
                    const ticketActualizado = ticketResult[0];
                    
                    //  EMITIR actualización en tiempo real
                    io.emit('ticketActualizado', {
                        ticket: ticketActualizado,
                        accion: 'actualizado',
                        timestamp: new Date()
                    });
                    
                    console.log(` Ticket ${ticketId} actualizado a ${estado} - Notificación enviada`);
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
            console.error(' Error al eliminar el ticket:', err);
            res.status(500).json({ error: 'Error al eliminar ticket' });
        } else {
            //  EMITIR eliminación en tiempo real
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

// Función para emitir nuevo ticket (será llamada desde el bot)
const emitirNuevoTicket = (ticketData) => {
    io.emit('nuevoTicket', {
        ticket: ticketData,
        accion: 'nuevo',
        timestamp: new Date()
    });
    console.log(` Nuevo ticket emitido: ID ${ticketData.id}`);
};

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
    
    // Escuchar eventos del cliente
    socket.on('solicitarActualizacion', () => {
        // Cliente solicita actualización manual
        db.query('SELECT * FROM tickets ORDER BY fecha DESC LIMIT 10', (err, tickets) => {
            if (!err) {
                socket.emit('ticketsActualizados', tickets);
            }
        });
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

// Exportar función para uso desde otros archivos
module.exports = { emitirNuevoTicket, io };

/* ----------- INICIAR SERVIDOR ----------- */
server.listen(port, () => {
    console.log(` Servidor con WebSockets ejecutándose en http://localhost:${port}`);
    console.log(` API REST disponible en http://localhost:${port}/api/tickets`);
    console.log(` WebSockets habilitados para tiempo real`);
});
