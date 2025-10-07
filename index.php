<?php session_start(); if (isset($_SESSION['usuario'])) { header("Location: lobby.php"); exit(); } ?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Login</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light d-flex align-items-center" style="min-height:100vh;">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-sm-10 col-md-6 col-lg-4">
        <div class="card shadow">
          <div class="card-body">
            <h4 class="mb-3 text-center">Iniciar sesión</h4>
            <?php if (isset($_GET['e'])): ?>
              <div class="alert alert-danger"><?= htmlspecialchars($_GET['e']) ?></div>
            <?php endif; ?>
            <form method="POST" action="login.php" autocomplete="off">
              <div class="mb-3">
                <label class="form-label">Correo</label>
                <input type="email" name="correo" class="form-control" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Contraseña</label>
                <input type="password" name="password" class="form-control" required>
              </div>
              <button class="btn btn-primary w-100" type="submit">Entrar</button>
            </form>
            <div class="text-center mt-3">
              <a href="register.php">Crear cuenta</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
