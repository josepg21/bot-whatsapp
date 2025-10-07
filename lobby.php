<?php
session_start();
if (!isset($_SESSION["usuario"])) {
    header("Location: index.php");
    exit();
}

$pagina = isset($_GET['page']) ? $_GET['page'] : 'inicio';
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Lobby - Proyecto Web HCE</title>
    <!-- Bootstrap -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <style>
        body {
            background-color: #dee2e6; /* Fondo gris claro */
        }
        .sidebar {
            width: 240px;
            min-height: 100vh;
            background-color: #440d9cff; /*Sidebar violeta  medio raro-Necesario actualizar al color correspondiente*/
        }
        .sidebar a {
            color: white;
            text-decoration: none;
            padding: 12px 20px;
            display: block;
            border-radius: 8px;
            margin: 4px 0;
        }
        .sidebar a:hover {
            background-color: rgba(255, 255, 255, 0.2);
        }
        .sidebar h2 {
            color: white;
            text-align: center;
            padding: 20px 0;
            border-bottom: 1px solid rgba(255,255,255,0.3);
        }
        .content {
            flex: 1;
            padding: 30px;
        }
    </style>
</head>
<body>
    <div class="d-flex">
        <!-- Sidebar -->
        <div class="sidebar d-flex flex-column p-3">
            <h2 class="bi bi-terminal">HCE</h2>
            <a href="lobby.php?page=inicio"><i class="bi bi-house-door"></i> Inicio</a>
            <a href="lobby.php?page=sedes"><i class="bi bi-building"></i> Sedes</a>
            <a href="lobby.php?page=contactos"><i class="bi bi-person-lines-fill"></i> Contactos</a>
            <a href="lobby.php?page=tickets"><i class="bi bi-ticket-detailed"></i> Tickets</a>
            <a href="lobby.php?page=resumen"><i class="bi bi-graph-up"></i> Resumen</a>
            <hr style="color:white;">
            <a href="logout.php"><i class="bi bi-box-arrow-right"></i> Cerrar Sesión</a>
        </div>


        <!-- Contenido dinámico -->
        <div class="content w-100">
            <div class="card shadow-lg p-4">
                <?php
                    $ruta = "pages/" . $pagina . ".php";
                    if (file_exists($ruta)) {
                        include($ruta);
                    } else {
                        echo "<h2>Página no encontrada</h2>";
                    }
                ?>
            </div>
        </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
