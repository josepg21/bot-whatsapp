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
        console.error('Error al registrar ticket:', err)
        } else {
        console.log('Ticket registrado con ID:', results.insertId)
        }
    })

    // Respuesta automática básica
    if (text?.toLowerCase().trim() === 'buenas noches') {
        await sock.sendMessage(sender, { text: " Buenas noches, estimado usuario,\n¡Bienvenido a *Soporte de Historias Clínicas Electrónicas (HCE) JESUS DEL NORTE* 🫡!, para recordarle que el día de hoy nos apoya de manera remota la sede de *SAN PABLO SURCO* *994 033 827*, por favor llamar de manera directa a nuestro celular para recibir el apoyo que necesitas *(No realizar llamada WhatsApp)*  📲 🕖 a partir de las 07:00 am estamos de regreso, Gracias.😊🧡💜" })
    } else {
        await sock.sendMessage(sender, { text: "Estimado usuario,\n¡Bienvenido a *Soporte de Historias Clínicas Electrónicas (HCE) JESUS DEL NORTE* 🫡!, para recordarle que el día de hoy nos apoya de manera remota la sede de *SAN PABLO SURCO* *994 033 827*, por favor llamar de manera directa a nuestro celular para recibir el apoyo que necesitas *(No realizar llamada WhatsApp)*   a partir de las 07:00 am estamos de regreso, Gracias.😊🧡💜" })
    }
    })
}

startSock()
