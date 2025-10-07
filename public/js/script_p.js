const apiURL = 'http://localhost:3001/api/tickets';
const ticketsPorPagina = 10;
let paginaActual = 1;
let ticketsTotales = [];
let criterioOrden = 'fecha_desc';
let idsPrevios = new Set(); // Para detectar nuevos tickets

async function cargarTickets() {
    const tbody = document.querySelector('#tabla-tickets tbody');
    tbody.innerHTML = '';

    try {
    const res = await fetch(apiURL);
    const nuevosTickets = await res.json();

    const nuevosIDs = new Set(nuevosTickets.map(t => t.id));
    const idsAgregados = [...nuevosIDs].filter(id => !idsPrevios.has(id));

    ticketsTotales = nuevosTickets;
    idsPrevios = nuevosIDs; // actualizamos referencia

    mostrarPagina(paginaActual, idsAgregados);
    renderizarControlesPaginacion();
    actualizarContadores();
    } catch (error) {
    console.error(' Error al cargar tickets:', error);
    }
}

function mostrarPagina(pagina, idsNuevos = []) {
    const tbody = document.querySelector('#tabla-tickets tbody');
    tbody.innerHTML = '';

    let ticketsOrdenados = [...ticketsTotales];

    if (criterioOrden === 'fecha_asc') {
    ticketsOrdenados.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    } else if (criterioOrden === 'fecha_desc') {
    ticketsOrdenados.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    } else if (criterioOrden === 'estado_asc') {
    ticketsOrdenados.sort((a, b) => a.estado.localeCompare(b.estado));
    } else if (criterioOrden === 'estado_desc') {
    ticketsOrdenados.sort((a, b) => b.estado.localeCompare(a.estado));
    }

    const inicio = (pagina - 1) * ticketsPorPagina;
    const fin = inicio + ticketsPorPagina;
    const ticketsPagina = ticketsOrdenados.slice(inicio, fin);

    ticketsPagina.forEach(ticket => {
    const fila = document.createElement('tr');
    if (idsNuevos.includes(ticket.id)) {
        fila.classList.add('nuevo-ticket');
        setTimeout(() => fila.classList.remove('nuevo-ticket'), 2000);
    }
    fila.innerHTML = `
        <td>${ticket.numero}</td>
        <td>${ticket.mensaje}</td>
        <td>${ticket.estado}</td>
        <td>${new Date(ticket.fecha).toLocaleString()}</td>
        <td class="acciones">
        <button class="resuelto" onclick="cambiarEstado(${ticket.id})">Resolver</button>
        <button class="eliminar" onclick="eliminarTicket(${ticket.id})">Eliminar</button>
        <button class="Ver" onclick="verMensajeCompleto(${ticket.id})">Ver</button>
        </td>
    `;
    tbody.appendChild(fila);
    });
}

function renderizarControlesPaginacion() {
    const paginacionDiv = document.getElementById('paginacion');
    paginacionDiv.innerHTML = '';

    const totalPaginas = Math.ceil(ticketsTotales.length / ticketsPorPagina);

    const anterior = document.createElement('button');
    anterior.textContent = 'Anterior';
    anterior.disabled = paginaActual === 1;
    anterior.onclick = () => {
    paginaActual--;
    mostrarPagina(paginaActual);
    renderizarControlesPaginacion();
    };

    const siguiente = document.createElement('button');
    siguiente.textContent = 'Siguiente';
    siguiente.disabled = paginaActual === totalPaginas;
    siguiente.onclick = () => {
    paginaActual++;
    mostrarPagina(paginaActual);
    renderizarControlesPaginacion();
    };

    paginacionDiv.appendChild(anterior);
    paginacionDiv.appendChild(document.createTextNode(` Página ${paginaActual} de ${totalPaginas} `));
    paginacionDiv.appendChild(siguiente);
}

async function cambiarEstado(id) {
    const res = await fetch(`${apiURL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado: 'resuelto' })
    });

    if (res.ok) {
    alert(' Estado actualizado');
    cargarTickets();
    } else {
    alert(' Error al actualizar estado');
    }
}

async function eliminarTicket(id) {
    if (!confirm('¿Seguro que deseas eliminar este ticket?')) return;

    const res = await fetch(`${apiURL}/${id}`, { method: 'DELETE' });

    if (res.ok) {
    alert('Ticket eliminado');
    cargarTickets();
    } else {
    alert('Error al eliminar');
    }
}

//  Evento para cambiar el orden desde el select
document.addEventListener('DOMContentLoaded', () => {
    const ordenSelect = document.getElementById('orden-select');
    if (ordenSelect) {
    ordenSelect.addEventListener('change', (e) => {
        criterioOrden = e.target.value;
        mostrarPagina(paginaActual);
        renderizarControlesPaginacion();
    });
    }

    cargarTickets();
});

function exportarExcel() {
    const datos = ticketsTotales.map(ticket => ({
    ID: ticket.id,
    Número: ticket.numero,
    Mensaje: ticket.mensaje,
    Estado: ticket.estado,
    Fecha: new Date(ticket.fecha).toLocaleString()
    }));

    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Tickets");

    XLSX.writeFile(wb, "REPORTE_HCE_TICKETS_CJN_2025.xlsx");
}

function actualizarContadores() {
    const total = ticketsTotales.length;
    const pendientes = ticketsTotales.filter(t => t.estado.toLowerCase() === 'pendiente').length;
    const resueltos = ticketsTotales.filter(t => t.estado.toLowerCase() === 'resuelto').length;

    const totalEl = document.getElementById('contador-total');
    const pendientesEl = document.getElementById('contador-pendientes');
    const resueltosEl = document.getElementById('contador-resueltos');

    if (totalEl) totalEl.textContent = total;
    if (pendientesEl) pendientesEl.textContent = pendientes;
    if (resueltosEl) resueltosEl.textContent = resueltos;
}

function verMensajeCompleto(id) {
    const ticket = ticketsTotales.find(t => t.id === id);
    if (!ticket) return;

    const modal = document.getElementById('modal-mensaje');
    const contenido = document.getElementById('modal-contenido');

    contenido.textContent = ticket.mensaje;
    modal.style.display = 'flex'; // O 'block' si usas block en vez de flex
}

/*async function cambiarEstado(id) {
    const usuarioActual = '<?php echo $_SESSION["usuario"]; ?>'; // o dinámico desde PHP
    const res = await fetch('/php/resolver_ticket.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            ticket_id: id,
            accion: 'Resuelto',
            usuario_resolvio: usuarioActual
        })
    });

    const data = await res.json();

    if (res.ok) {
        alert(data.message);
        cargarTickets();
    } else {
        alert('Error al actualizar estado');
    }
}
*/
