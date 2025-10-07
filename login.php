<?php
session_start();
require_once "db.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: index.php");
    exit();
}

$correo   = trim($_POST['correo'] ?? '');
$password = $_POST['password'] ?? '';

if ($correo === '' || $password === '') {
    header("Location: index.php?e=Completa+todos+los+campos");
    exit();
}

$stmt = $conn->prepare("SELECT id, nombre, correo, password FROM usuarios WHERE correo = ?");
$stmt->bind_param("s", $correo);
$stmt->execute();
$res = $stmt->get_result();

if ($res && $res->num_rows === 1) {
    $u = $res->fetch_assoc();
    if (password_verify($password, $u['password'])) {
        $_SESSION['usuario_id'] = $u['id'];
        $_SESSION['usuario']    = $u['nombre'];
        header("Location: lobby.php");
        exit();
    }
}

header("Location: index.php?e=Usuario+o+contrase%C3%B1a+incorrectos");
exit();
