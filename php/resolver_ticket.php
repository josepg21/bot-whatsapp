<?php
session_start();
header('Content-Type: application/json');

// Validar sesión
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['message' => 'No autenticado']);
    exit();
}

// Validar datos POST
if (!isset($_POST['ticket_id']) || !isset($_POST['accion'])) {
    echo json_encode(['message' => 'Datos incompletos']);
    exit();
}

$ticket_id = intval($_POST['ticket_id']);
$accion = $_POST['accion'];
$usuario_resolvio = $_SESSION['usuario']; // Nombre de usuario que resolvió

require 'conexion.php'; // Asegúrate que contiene $conn = new mysqli(...)

$stmt = $conn->prepare("UPDATE tickets_soporte SET estado = ?, usuario_resolvio = ? WHERE id = ?");
$stmt->bind_param("ssi", $accion, $usuario_resolvio, $ticket_id);

if ($stmt->execute()) {
    echo json_encode(['message' => 'Ticket actualizado correctamente']);
} else {
    echo json_encode(['message' => 'Error al actualizar ticket']);
}

$stmt->close();
$conn->close();
