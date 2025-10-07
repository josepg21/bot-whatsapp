<?php
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT); // debug útil en teoria
$host = 'localhost';
$usuario = 'root';
$contrasena = ''; 
$base_datos = 'bot_whatsapp';

// Crear conexión
$conn = new mysqli($host, $usuario, $contrasena, $base_datos);

// Verificar conexión
if ($conn->connect_error) {
    error_log("Error de conexión a la base de datos: " . $conn->connect_error);
    die(" No se pudo conectar con la base de datos.");
}

// Establecer codificación
$conn->set_charset("utf8mb4");
?>
