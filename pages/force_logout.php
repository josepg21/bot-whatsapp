<?php
// force_logout.php
session_start();

// Lista blanca de redirecciones — mantener sincronizada con pages/sedes.php
$redirects = [
    'hosix1' => 'https://ejemplo.com/hosix1',
    'hosix2' => 'https://ejemplo.com/hosix2',
    'hosix3' => 'https://ejemplo.com/hosix3',
    'hosix4' => 'https://ejemplo.com/hosix4',
    'hosix5' => 'https://ejemplo.com/hosix5',
    'hosix6' => 'https://ejemplo.com/hosix6',
    'hosix7' => 'https://ejemplo.com/hosix7',
];

// Solo permitir método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: index.php");
    exit();
}

$site = $_POST['site'] ?? '';
$site = preg_replace('/[^a-z0-9_]/i', '', $site);

// Destruir sesión
$_SESSION = [];
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}
session_destroy();

// Redirigir si existe en la lista blanca
if ($site && isset($redirects[$site])) {
    header("Location: " . $redirects[$site]);
    exit();
}

// Fallback al login
header("Location: index.php");
exit();
