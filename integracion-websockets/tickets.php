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
