#  Guía de Contribución

¡Gracias por tu interés en contribuir al proyecto Bot WhatsApp! Esta guía te ayudará a entender cómo puedes participar y mejorar el proyecto.

##  Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [¿Cómo puedo contribuir?](#cómo-puedo-contribuir)
- [Configuración del Entorno de Desarrollo](#configuración-del-entorno-de-desarrollo)
- [Estándares de Código](#estándares-de-código)
- [Proceso de Pull Request](#proceso-de-pull-request)
- [Reporte de Bugs](#reporte-de-bugs)
- [Sugerencias de Funcionalidades](#sugerencias-de-funcionalidades)

##  Código de Conducta

Este proyecto se adhiere a un código de conducta. Al participar, se espera que respetes este código:

- Sé respetuoso y constructivo
- Acepta las críticas constructivas
- Enfócate en lo que es mejor para la comunidad
- Muestra empatía hacia otros miembros de la comunidad

##  ¿Cómo puedo contribuir?

### Formas de contribuir:

1. **Reportar bugs** 
2. **Sugerir nuevas funcionalidades** 
3. **Mejorar la documentación** 
4. **Escribir código** 
5. **Revisar Pull Requests** 
6. **Crear tests** 

##  Configuración del Entorno de Desarrollo

### Prerrequisitos

- Node.js 16+
- PHP 7.4+
- MariaDB/MySQL
- Git

### Configuración inicial

1. **Fork el repositorio**
```bash
# En GitHub, haz click en Fork
```

2. **Clonar tu fork**
```bash
git clone https://github.com/TU_USUARIO/bot-whatsapp.git
cd bot-whatsapp
```

3. **Agregar el repositorio original como upstream**
```bash
git remote add upstream https://github.com/USUARIO_ORIGINAL/bot-whatsapp.git
```

4. **Instalar dependencias**
```bash
npm install
```

5. **Configurar la base de datos**
```bash
mysql -u root -p < install.sql
```

6. **Configurar variables de entorno**
```bash
cp .env.example .env
# Edita .env con tus configuraciones
```

7. **Ejecutar el proyecto**
```bash
# Terminal 1: Bot de WhatsApp
node index.js

# Terminal 2: API
node api.js

# Terminal 3: Servidor web (si usas uno local)
php -S localhost:8000
```

##  Estándares de Código

### JavaScript/Node.js

#### Estilo de código
```javascript
//  Correcto
const obtenerTickets = async () => {
    try {
        const tickets = await db.query('SELECT * FROM tickets');
        return tickets;
    } catch (error) {
        console.error('Error al obtener tickets:', error);
        throw error;
    }
};

// ❌ Incorrecto
function getTickets(){
const tickets=db.query('SELECT * FROM tickets')
return tickets
}
```

#### Convenciones de nomenclatura

- **Variables y funciones**: `camelCase`
- **Constantes**: `UPPER_SNAKE_CASE`
- **Archivos**: `kebab-case.js`
- **Clases**: `PascalCase`

```javascript
// Variables
const ticketCount = 10;
const userMessage = "Hola mundo";

// Constantes  
const MAX_TICKETS_PER_USER = 50;
const DATABASE_CONNECTION_TIMEOUT = 5000;

// Funciones
const procesarMensaje = () => {};
const enviarRespuestaAutomatica = () => {};

// Clases
class TicketManager {}
class WhatsAppBot {}
```

### PHP

#### Estilo de código
```php
<?php
//  Correcto
function obtenerTicketsPendientes($limite = 10) {
    global $conn;
    
    $stmt = $conn->prepare("SELECT * FROM tickets WHERE estado = ? LIMIT ?");
    $stmt->bind_param("si", $estado, $limite);
    $estado = 'pendiente';
    $stmt->execute();
    
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

//  Incorrecto
function getTickets(){
$query="select * from tickets where estado='pendiente'";
$result=mysql_query($query);
return $result;
}
```

#### Convenciones PHP

- Usar **PSR-12** como estándar de código
- **Variables**: `$snake_case`
- **Funciones**: `camelCase`
- **Constantes**: `UPPER_SNAKE_CASE`
- **Clases**: `PascalCase`

### SQL

```sql
--  Correcto
SELECT 
    t.id,
    t.numero,
    t.mensaje,
    t.estado,
    u.nombre AS resuelto_por
FROM tickets t
LEFT JOIN usuarios u ON t.resuelto_por = u.nombre
WHERE t.estado = 'pendiente'
ORDER BY t.fecha DESC
LIMIT 10;

--  Incorrecto
select * from tickets where estado='pendiente'
```

### Documentación de código

#### JavaScript
```javascript
/**
 * Procesa un mensaje recibido de WhatsApp y crea un ticket
 * @param {Object} message - El objeto mensaje de WhatsApp
 * @param {string} message.text - El texto del mensaje
 * @param {string} message.sender - El número del remitente
 * @returns {Promise<number>} ID del ticket creado
 */
const procesarMensajeWhatsApp = async (message) => {
    // Implementación...
};
```

#### PHP
```php
/**
 * Obtiene los tickets pendientes de la base de datos
 * 
 *  @param int $limite Número máximo de tickets a obtener
 *  @param string $ordenPor Campo por el cual ordenar ('fecha', 'id')
 *  @return array Lista de tickets pendientes
  * @throws Exception Si hay error en la consulta
 */
function obtenerTicketsPendientes($limite = 10, $ordenPor = 'fecha') {
    // Implementación...
}
```

##  Proceso de Pull Request

### Antes de empezar

1. Revisa los [issues existentes](../../issues)
2. Crea un issue si no existe uno relacionado
3. Comenta en el issue que trabajarás en él

### Workflow

1. **Crear una rama**
```bash
git checkout -b feature/nueva-funcionalidad
# o
git checkout -b bugfix/correccion-error
# o  
git checkout -b docs/mejora-documentacion
```

2. **Hacer commits descriptivos**
```bash
git commit -m "feat: agregar validación de números de WhatsApp"
git commit -m "fix: corregir problema de reconexión automática"  
git commit -m "docs: actualizar documentación de la API"
```

#### Convención de commits

Usar [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nueva funcionalidad
- `fix:` Corrección de bug
- `docs:` Cambios en documentación
- `style:` Cambios de formato (no funcionales)
- `refactor:` Refactorización de código
- `test:` Agregar o modificar tests
- `chore:` Tareas de mantenimiento

3. **Mantener tu rama actualizada**
```bash
git fetch upstream
git rebase upstream/main
```

4. **Push de tu rama**
```bash
git push origin feature/nueva-funcionalidad
```

5. **Crear Pull Request**

En GitHub, ve a tu fork y crea un PR con:

- **Título descriptivo** siguiendo convenciones de commits
- **Descripción detallada** del cambio
- **Referencias** a issues relacionados
- **Screenshots** si aplica
- **Lista de verificación** completada

#### Template de PR

```markdown
##  Descripción
Breve descripción del cambio.

##  Issues relacionados
- Closes #123
- Related to #456

##  Tipo de cambio
- [ ] Bug fix
- [ ] Nueva funcionalidad
- [ ] Breaking change
- [ ] Documentación

##  Checklist
- [ ] Mi código sigue los estándares del proyecto
- [ ] He realizado auto-revisión de mi código  
- [ ] He comentado mi código, especialmente en áreas complejas
- [ ] He hecho cambios correspondientes en la documentación
- [ ] Mis cambios no generan nuevos warnings
- [ ] He agregado tests que prueban mi fix o funcionalidad
- [ ] Tests nuevos y existentes pasan localmente
```

##  Reporte de Bugs

### Antes de reportar

1. **Busca** en issues existentes
2. **Actualiza** a la última versión
3. **Reproduce** el error consistentemente

### Template de Bug Report

```markdown
##  Descripción del Bug
Descripción clara y concisa del bug.

##  Pasos para Reproducir
1. Ir a '...'
2. Hacer click en '....'
3. Scroll down to '....'
4. Ver error

##  Comportamiento Esperado
Lo que debería haber pasado.

##  Comportamiento Actual
Lo que pasó realmente.

##  Entorno
- OS: [e.g. Windows 10]
- Node.js: [e.g. 18.0.0]
- PHP: [e.g. 8.0.0]
- Navegador: [e.g. Chrome 96.0]

##  Contexto Adicional
Cualquier otra información relevante.
```

##  Sugerencias de Funcionalidades

### Template de Feature Request

```markdown
##  Descripción de la Funcionalidad
Descripción clara de la funcionalidad solicitada.

##  Problema que Resuelve
¿Qué problema resuelve esta funcionalidad?

##  Solución Propuesta
Describe cómo te imaginas que funcione.

##  Alternativas Consideradas
Otras alternativas que hayas considerado.

##  Criterios de Aceptación
- [ ] Criterio 1
- [ ] Criterio 2
- [ ] Criterio 3
```

##  Testing

### Ejecutar tests
```bash
# Tests unitarios
npm test

# Tests de integración  
npm run test:integration

# Coverage
npm run test:coverage
```

### Escribir tests

```javascript
// Ejemplo de test para una función
describe('procesarMensajeWhatsApp', () => {
    test('debe crear ticket con mensaje válido', async () => {
        const mensaje = {
            text: 'Hola, necesito ayuda',
            sender: '51987654321@s.whatsapp.net'
        };
        
        const ticketId = await procesarMensajeWhatsApp(mensaje);
        
        expect(ticketId).toBeGreaterThan(0);
        expect(typeof ticketId).toBe('number');
    });
    
    test('debe rechazar mensaje vacío', async () => {
        const mensaje = {
            text: '',
            sender: '51987654321@s.whatsapp.net'
        };
        
        await expect(procesarMensajeWhatsApp(mensaje))
            .rejects
            .toThrow('Mensaje no puede estar vacío');
    });
});
```

##  Documentación

### Actualizando docs

- **README.md**: Información general y setup
- **docs/API.md**: Documentación de endpoints
- **docs/DATABASE.md**: Esquema de base de datos
- **Comentarios en código**: Para funciones complejas

### Estilo de documentación

- Usar **Markdown** para todo
- **Emojis** para hacer más visual
- **Ejemplos de código** cuando sea relevante
- **Enlaces** a recursos externos
- **Screenshots** cuando ayuden

##  Revisión de Código

### Al revisar PRs

-  **Funcionalidad**: ¿Hace lo que dice que hace?
-  **Código limpio**: ¿Es legible y mantenible?  
-  **Rendimiento**: ¿Hay optimizaciones obvias?
-  **Seguridad**: ¿Introduce vulnerabilidades?
-  **Tests**: ¿Están cubiertos los casos importantes?
-  **Documentación**: ¿Está actualizada?

### Feedback constructivo

```markdown
#  Correcto
Considera usar `const` en lugar de `let` para esta variable ya que no se reasigna.

#  Incorrecto  
Este código está mal.
```

##  ¡Gracias!

Toda contribución es valiosa, desde corregir typos hasta implementar funcionalidades complejas. 

¡Esperamos tus contribuciones! 
