const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2');

const app = express();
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
    const { estado } = req.body;

    db.query('UPDATE tickets SET estado = ? WHERE id = ?', [estado, ticketId], (err, result) => {
    if (err) {
        console.error(' Error al actualizar el estado:', err);
        res.status(500).json({ error: 'Error al actualizar estado' });
    } else {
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
        res.json({ message: 'Ticket eliminado correctamente' });
    }
    });
});

/* ----------- INICIAR SERVIDOR ----------- */
app.listen(port, () => {
    console.log(` API escuchando en http://localhost:${port}/api/tickets`);
});
