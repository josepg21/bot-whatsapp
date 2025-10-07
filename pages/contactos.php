<?php
// pages/contactos.php
// Arreglo de contactos (ajusta nombres y números)
$contactos = [
  ['nombre' => 'Katherine Jauregui', 'cargo' => 'Coordinadora TI(Sede-CJN)', 'telefono' => '+51 934 027 481', 'email' => 'kjauregui@sanpablo.com.pe'],
  ['nombre' => 'María Rojas',  'cargo' => 'Coordinador(Sede-CSG)', 'telefono' => '+51 999-000-002', 'email' => 'maria@ejemplo.com'],
  ['nombre' => 'Luis Gómez',   'cargo' => 'Coordinador(Sede-SP)', 'telefono' => '+51 999-000-003', 'email' => 'luis@ejemplo.com'],
  ['nombre' => 'Ana Torres',   'cargo' => 'Coordinador(Sede-SJB)', 'telefono' => '+51 999-000-004', 'email' => 'ana@ejemplo.com'],
  ['nombre' => 'Rita Salas',   'cargo' => 'Coordinador(Sede-SMS)', 'telefono' => '+51 999-000-005', 'email' => 'rita@ejemplo.com'],
  ['nombre' => 'Diego León',   'cargo' => 'Coordinador(Sede-AQP)', 'telefono' => '+51 999-000-006', 'email' => 'diego@ejemplo.com'],
  ['nombre' => 'Sofía Méndez', 'cargo' => 'Coordinador(Sede-LM)', 'telefono' => '+51 999-000-007', 'email' => 'sofia@ejemplo.com'],
];
?>

<div class="container">
  <h2 class="mb-4"><i class="bi bi-person-lines-fill"></i> Contactos</h2>

  <div class="row">
    <?php foreach ($contactos as $c): ?>
      <div class="col-12 col-sm-6 col-md-4 mb-3">
        <div class="card h-100 shadow-sm">
          <div class="card-body d-flex">
            <div class="me-2 d-flex align-items-start">
              <i class="bi bi-person-circle fs-1 text-secondary"></i>
            </div>
            <div>
              <h5 class="card-title mb-1"><?php echo htmlspecialchars($c['nombre']); ?></h5>
              <p class="mb-1 text-muted"><?php echo htmlspecialchars($c['cargo']); ?></p>
              <p class="mb-1"><i class="bi bi-telephone-fill text-success"></i> <?php echo htmlspecialchars($c['telefono']); ?></p>
              <p class="mb-0"><i class="bi bi-envelope-fill text-primary"></i> <?php echo htmlspecialchars($c['email']); ?></p>
            </div>
          </div>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</div>
