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
const readline = require('readline')

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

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

const askQuestion = (query) => new Promise(resolve => rl.question(query, resolve))

const startSock = async () => {
    console.log('--- Configuración Inicial de la Respuesta Automática ---')
    
    const sedeApoyo = await askQuestion('Ingrese el nombre de la sede de apoyo (e.g., SAN PABLO SURCO): ')
    
    const numeroApoyo = await askQuestion('Ingrese el número de teléfono de apoyo (e.g., 994 033 827): ')
    
    rl.close()

    console.log(`Configurado: Sede: ${sedeApoyo}, Teléfono: ${numeroApoyo}`)
    console.log('----------------------------------------------------')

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

    if (!sender.endsWith('@s.whatsapp.net')) return

    console.log(` ${sender}: ${text}`)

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

    const mensajeBase = `Estimado usuario,\n¡Bienvenido a *Soporte de Historias Clínicas Electrónicas (HCE) JESUS DEL NORTE* 🫡!, para recordarle que el día de hoy nos apoya de manera remota la sede de *${sedeApoyo}* *${numeroApoyo}*, por favor llamar de manera directa a nuestro celular para recibir el apoyo que necesitas *(No realizar llamada WhatsApp)*`
    
    const mensajeBuenasNoches = `${mensajeBase} 📲 🕖 a partir de las 07:00 am estamos de regreso, Gracias.😊🧡💜`
    const mensajeDefault = `${mensajeBase} a partir de las 07:00 am estamos de regreso, Gracias.😊🧡💜`

    if (text?.toLowerCase().trim() === 'buenas noches') {
        await sock.sendMessage(sender, { text: mensajeBuenasNoches })
    } else {
        await sock.sendMessage(sender, { text: mensajeDefault })
    }
    })
}

startSock()