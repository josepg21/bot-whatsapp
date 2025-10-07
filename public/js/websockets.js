// =============================================
// WEBSOCKETS PARA TIEMPO REAL
// =============================================

// Conectar a WebSocket del servidor
const socket = io('http://localhost:3001');

let estadisticasActuales = {
    total: 0,
    pendientes: 0,
    resueltos: 0
};

// =============================================
// EVENTOS DE CONEXIÓN
// =============================================

socket.on('connect', () => {
    console.log(' Conectado a WebSocket para tiempo real');
    
    // Mostrar indicador de conexión
    mostrarEstadoConexion('Conectado', 'success');
    
    // Solicitar datos iniciales
    socket.emit('solicitarActualizacion');
});

socket.on('disconnect', () => {
    console.log(' Desconectado del WebSocket');
    mostrarEstadoConexion('Desconectado', 'error');
});

socket.on('connect_error', (error) => {
    console.error('Error de conexión WebSocket:', error);
    mostrarEstadoConexion('Error de conexión', 'error');
});

// =============================================
// EVENTOS DE TICKETS
// =============================================

// Nuevo ticket desde WhatsApp
socket.on('nuevoTicket', (data) => {
    console.log('📩 Nuevo ticket recibido:', data);
    
    // Agregar ticket a la tabla
    agregarTicketATabla(data.ticket);
    
    // Mostrar notificación
    mostrarNotificacion(`Nuevo ticket de ${extraerTelefono(data.ticket.numero)}`, 'info');
    
    // Actualizar contadores
    actualizarContadores();
    
    // Sonido de notificación (opcional)
    reproducirSonidoNotificacion();
});

// Ticket actualizado
socket.on('ticketActualizado', (data) => {
    console.log(' Ticket actualizado:', data);
    
    // Actualizar ticket en la tabla
    actualizarTicketEnTabla(data.ticket);
    
    // Mostrar notificación
    mostrarNotificacion(`Ticket ${data.ticket.id} ${data.ticket.estado}`, 'success');
    
    // Actualizar contadores
    actualizarContadores();
});

// Ticket eliminado
socket.on('ticketEliminado', (data) => {
    console.log(' Ticket eliminado:', data);
    
    // Eliminar ticket de la tabla
    eliminarTicketDeTabla(data.ticketId);
    
    // Mostrar notificación
    mostrarNotificacion(`Ticket ${data.ticketId} eliminado`, 'warning');
    
    // Actualizar contadores
    actualizarContadores();
});

// Estadísticas actualizadas
socket.on('estadisticas', (data) => {
    console.log(' Estadísticas recibidas:', data);
    estadisticasActuales = data;
    actualizarContadoresUI(data);
});

socket.on('estadisticasActualizadas', (data) => {
    console.log(' Estadísticas actualizadas:', data);
    estadisticasActuales = data;
    actualizarContadoresUI(data);
});

// =============================================
// FUNCIONES DE MANIPULACIÓN DE UI
// =============================================

function agregarTicketATabla(ticket) {
    const tabla = document.querySelector('#tabla-tickets tbody');
    if (!tabla) return;
    
    // Verificar si el ticket ya existe
    const existente = document.querySelector(`tr[data-ticket-id="${ticket.id}"]`);
    if (existente) return;
    
    const fila = document.createElement('tr');
    fila.setAttribute('data-ticket-id', ticket.id);
    fila.className = 'nuevo-ticket'; // Para animación CSS
    
    const telefono = extraerTelefono(ticket.numero);
    const fecha = formatearFecha(ticket.fecha);
    const mensajeCorto = ticket.mensaje.length > 50 
        ? ticket.mensaje.substring(0, 50) + '...' 
        : ticket.mensaje;
    
    fila.innerHTML = `
        <td>${telefono}</td>
        <td>
            <span class="mensaje-preview" onclick="mostrarMensajeCompleto('${ticket.mensaje.replace(/'/g, "\\'")}')">
                ${mensajeCorto}
            </span>
        </td>
        <td>
            <span class="badge badge-${ticket.estado === 'pendiente' ? 'warning' : 'success'}">
                ${ticket.estado}
            </span>
        </td>
        <td>${fecha}</td>
        <td>
            <button class="btn btn-sm btn-success" onclick="resolverTicket(${ticket.id})">
                <i class="bi bi-check-circle"></i> Resolver
            </button>
            <button class="btn btn-sm btn-danger" onclick="eliminarTicket(${ticket.id})">
                <i class="bi bi-trash"></i>
            </button>
        </td>
    `;
    
    // Agregar al principio de la tabla
    tabla.insertBefore(fila, tabla.firstChild);
    
    // Animación de entrada
    setTimeout(() => {
        fila.classList.remove('nuevo-ticket');
    }, 1000);
    
    // Límitar cantidad de tickets mostrados
    const filas = tabla.querySelectorAll('tr');
    if (filas.length > 100) {
        tabla.removeChild(filas[filas.length - 1]);
    }
}

function actualizarTicketEnTabla(ticket) {
    const fila = document.querySelector(`tr[data-ticket-id="${ticket.id}"]`);
    if (!fila) return;
    
    // Actualizar estado
    const estadoSpan = fila.querySelector('.badge');
    if (estadoSpan) {
        estadoSpan.className = `badge badge-${ticket.estado === 'pendiente' ? 'warning' : 'success'}`;
        estadoSpan.textContent = ticket.estado;
    }
    
    // Resaltar cambio
    fila.classList.add('ticket-actualizado');
    setTimeout(() => {
        fila.classList.remove('ticket-actualizado');
    }, 2000);
}

function eliminarTicketDeTabla(ticketId) {
    const fila = document.querySelector(`tr[data-ticket-id="${ticketId}"]`);
    if (fila) {
        fila.classList.add('ticket-eliminado');
        setTimeout(() => {
            fila.remove();
        }, 500);
    }
}

function actualizarContadores() {
    // Contar tickets en la tabla actual
    const tabla = document.querySelector('#tabla-tickets tbody');
    if (!tabla) return;
    
    const filas = tabla.querySelectorAll('tr');
    let pendientes = 0;
    let resueltos = 0;
    
    filas.forEach(fila => {
        const badge = fila.querySelector('.badge');
        if (badge) {
            if (badge.textContent.trim() === 'pendiente') {
                pendientes++;
            } else {
                resueltos++;
            }
        }
    });
    
    const total = pendientes + resueltos;
    
    actualizarContadoresUI({
        total,
        pendientes,
        resueltos
    });
}

function actualizarContadoresUI(stats) {
    // Actualizar contadores en la UI
    const contadorTotal = document.getElementById('contador-total');
    const contadorPendientes = document.getElementById('contador-pendientes');
    const contadorResueltos = document.getElementById('contador-resueltos');
    
    if (contadorTotal) contadorTotal.textContent = stats.total;
    if (contadorPendientes) contadorPendientes.textContent = stats.pendientes;
    if (contadorResueltos) contadorResueltos.textContent = stats.resueltos;
}

// =============================================
// FUNCIONES DE UTILIDAD
// =============================================

function extraerTelefono(numeroWhatsApp) {
    // Extraer el número de teléfono de "51987654321@s.whatsapp.net"
    return numeroWhatsApp.split('@')[0];
}

function formatearFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-PE') + ' ' + date.toLocaleTimeString('es-PE', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function mostrarMensajeCompleto(mensaje) {
    // Mostrar modal o alert con el mensaje completo
    const modal = document.getElementById('modal-mensaje');
    const contenido = document.getElementById('modal-contenido');
    
    if (modal && contenido) {
        contenido.textContent = mensaje;
        modal.style.display = 'flex';
    } else {
        alert(mensaje);
    }
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    // Crear notificación toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    toast.textContent = mensaje;
    
    // Estilos inline para el toast
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${tipo === 'success' ? '#28a745' : tipo === 'error' ? '#dc3545' : tipo === 'warning' ? '#ffc107' : '#17a2b8'};
        color: white;
        padding: 12px 20px;
        border-radius: 5px;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(toast);
    
    // Mostrar con animación
    setTimeout(() => {
        toast.style.opacity = '1';
    }, 100);
    
    // Ocultar después de 4 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

function mostrarEstadoConexion(estado, tipo) {
    // Mostrar estado de conexión
    let indicador = document.getElementById('estado-conexion');
    
    if (!indicador) {
        indicador = document.createElement('div');
        indicador.id = 'estado-conexion';
        indicador.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 8px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            z-index: 9999;
            transition: all 0.3s ease;
        `;
        document.body.appendChild(indicador);
    }
    
    indicador.textContent = ` ${estado}`;
    indicador.className = `estado-${tipo}`;
    indicador.style.background = tipo === 'success' ? '#28a745' : '#dc3545';
    indicador.style.color = 'white';
}

function reproducirSonidoNotificacion() {
    // Reproducir sonido de notificación (opcional)
    try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmsbBBOX2uq5cScHHX7D7+GCQQ0PVq3n77BdHw4+ltryxHkpBSl+0fDei0ALEF252uWu');
        audio.play().catch(() => {
            // Si no se puede reproducir, ignorar silenciosamente
        });
    } catch (error) {
        // Ignorar errores de audio
    }
}

// =============================================
// FUNCIONES PARA INTERACTUAR CON TICKETS
// =============================================

function resolverTicket(ticketId) {
    const usuario = usuarioActual || 'Usuario'; // Variable global del usuario
    
    if (!confirm('¿Está seguro que desea marcar este ticket como resuelto?')) {
        return;
    }
    
    fetch(`http://localhost:3001/api/tickets/${ticketId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            estado: 'resuelto',
            resuelto_por: usuario
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Ticket resuelto:', data);
        // La actualización llegará vía WebSocket, no necesitamos hacer nada más
    })
    .catch(error => {
        console.error('Error al resolver ticket:', error);
        mostrarNotificacion('Error al resolver ticket', 'error');
    });
}

function eliminarTicket(ticketId) {
    if (!confirm('¿Está seguro que desea eliminar este ticket?')) {
        return;
    }
    
    fetch(`http://localhost:3001/api/tickets/${ticketId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        console.log('Ticket eliminado:', data);
        // La actualización llegará vía WebSocket, no necesitamos hacer nada más
    })
    .catch(error => {
        console.error('Error al eliminar ticket:', error);
        mostrarNotificacion('Error al eliminar ticket', 'error');
    });
}

// =============================================
// CSS DINÁMICO PARA ANIMACIONES
// =============================================

// Agregar estilos CSS dinámicamente
const styles = `
    .nuevo-ticket {
        animation: slideInRight 0.5s ease-out;
        background-color: #e8f5e8;
    }
    
    .ticket-actualizado {
        animation: pulse 0.5s ease-in-out;
        background-color: #fff3cd;
    }
    
    .ticket-eliminado {
        animation: fadeOut 0.5s ease-in-out;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.02); }
        100% { transform: scale(1); }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(0.8);
        }
    }
    
    .mensaje-preview {
        cursor: pointer;
        text-decoration: underline;
    }
    
    .mensaje-preview:hover {
        color: #007bff;
    }
`;

// Inyectar estilos
const styleSheet = document.createElement('style');
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);

console.log(' WebSockets para tiempo real cargados correctamente');
