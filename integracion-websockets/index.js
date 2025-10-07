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
