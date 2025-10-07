<?php
// pages/sedes.php
// Incluido desde lobby.php (lobby ya valida sesión)
// Proximamente agregar mas sedes-CLV
// Agregar seccion nueva para otras secciones

$hosixUrls = [
    'SEDE-CJN' => 'https://his.jesusdelnorte.com.pe',
    'SEDE-CSG' => 'https://his.clinicasangabriel.com.pe',
    'SEDE-SP' => 'https://his.sanpablo.com.pe',
    'SEDE-SJB' => 'https://his.clinicasanjuanbautista.com.pe',
    'SEDE-SMS' => 'https://his.santamarthadelsur.com.pe',
    'SEDE-AQP' => 'https://his.sanpabloarequipa.com.pe',
    'SEDE-LM' => 'https://his.sanpablotrujillo.com.pe',
];

$hosmedUrls = [
    'SEDE-CJN' => 'https://ejemplo.com/hosmed1',
    'SEDE-CSG' => 'https://ejemplo.com/hosmed2',
    'SEDE-SP' => 'https://ejemplo.com/hosmed3',
    'SEDE-SJB' => 'https://ejemplo.com/hosmed4',
    'SEDE-SMS' => 'https://ejemplo.com/hosmed5',
    'SEDE-AQP' => 'https://ejemplo.com/hosmed6',
    'SEDE-LM' => 'https://ejemplo.com/hosmed7',
];
?>

<div class="container">
  <h2 class="mb-4"><i class="bi bi-building"></i> Sedes</h2>

  <h4 class="mt-3">Hosix</h4>
  <div class="row g-3 mb-4">
    <?php foreach ($hosixUrls as $key => $url): ?>
      <div class="col-6 col-sm-4 col-md-3 col-lg-3">
        <div class="card h-100 text-center shadow-sm">
          <div class="card-body d-flex flex-column justify-content-center align-items-center">
            <a href="<?php echo htmlspecialchars($url); ?>" target="_blank" class="text-decoration-none">
              <i class="bi bi-hospital-fill fs-4 text-primary"></i>
              <p class="mb-1 mt-1"><?php echo ucfirst($key); ?></p>
            </a>

            <!-- Botón que abre modal; data-site lleva la clave y data-url la URL de cierre de sesión -->
            <button type="button"
                    class="btn btn-sm btn-danger mt-2 w-100 btn-force-logout"
                    data-bs-toggle="modal"
                    data-bs-target="#confirmForceLogoutModal"
                    data-site="<?php echo htmlspecialchars($key); ?>"
                    data-name="<?php echo htmlspecialchars(ucfirst($key)); ?>"
                    data-url="<?php 
                        // Construir la URL según la sede
                        $base_url = 'https://';
                        switch($key) {
                            case 'SEDE-CJN':
                                echo $base_url . 'his.jesusdelnorte.com.pe';
                                break;
                            case 'SEDE-CSG':
                                echo $base_url . 'his.clinicasangabriel.com.pe';
                                break;
                            case 'SEDE-SP':
                                echo $base_url . 'his.sanpablo.com.pe';
                                break;
                            case 'SEDE-SJB':
                                echo $base_url . 'his.clinicasanjuanbautista.com.pe';
                                break;
                            case 'SEDE-SMS':
                                echo $base_url . 'his.santamarthadelsur.com.pe';
                                break;
                            case 'SEDE-AQP':
                                echo $base_url . 'his.sanpabloarequipa.com.pe';
                                break;
                            case 'SEDE-LM':
                                echo $base_url . 'his.sanpablotrujillo.com.pe';
                                break;
                        }
                    ?>/cerrarSesion.aspx?reason=timeoutcookieended">
              <i class="bi bi-box-arrow-right"></i> Forzar cierre de sesión
            </button>
          </div>
        </div>
      </div>
    <?php endforeach; ?>
  </div>

  <h4 class="mt-2">Hosmed</h4>
  <div class="row g-3 mb-4">
    <?php foreach ($hosmedUrls as $key => $url): ?>
      <div class="col-6 col-sm-4 col-md-3 col-lg-3">
        <div class="card h-100 text-center shadow-sm">
          <div class="card-body d-flex flex-column justify-content-center align-items-center">
            <a href="<?php echo htmlspecialchars($url); ?>" target="_blank" class="text-decoration-none">
              <i class="bi bi-hospital fs-4 text-success"></i>
              <p class="mb-0 mt-1"><?php echo ucfirst($key); ?></p>
            </a>
          </div>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</div>

<!-- Modal de confirmación -->
<div class="modal fade" id="confirmForceLogoutModal" tabindex="-1" aria-labelledby="confirmForceLogoutModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <form method="POST" id="forceLogoutForm">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="confirmForceLogoutModalLabel">Forzar cierre de sesión</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div class="modal-body">
          <p id="forceLogoutText">¿Estás seguro de forzar el cierre de sesión?</p>
          <!-- campo oculto que contendrá la URL de la sede para el cierre de sesión -->
          <input type="hidden" name="site" id="forceLogoutSite" value="">
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
          <button type="submit" class="btn btn-danger">Forzar y redirigir</button>
        </div>
      </div>
    </form>
  </div>
</div>

<!-- Script para pasar datos al modal -->
<script>
document.addEventListener('DOMContentLoaded', function () {
  var modal = document.getElementById('confirmForceLogoutModal');
  modal.addEventListener('show.bs.modal', function (event) {
    var button = event.relatedTarget;
    var site = button.getAttribute('data-site');
    var name = button.getAttribute('data-name') || site;
    var url = button.getAttribute('data-url'); // Obtener la URL personalizada

    document.getElementById('forceLogoutText').textContent = '¿Forzar cierre de sesión y redirigir a ' + name + '?';
    document.getElementById('forceLogoutSite').value = site;

    // Cambiar la URL del formulario a la URL específica de la sede
    var form = document.getElementById('forceLogoutForm');
    form.action = url;
  });
});
</script>
