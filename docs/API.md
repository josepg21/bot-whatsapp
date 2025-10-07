# 📡 Documentación de la API REST

## Información General

- **URL Base**: `http://localhost:3001`
- **Formato**: JSON
- **Autenticación**: No requerida (considerar implementar en el futuro)
- **Content-Type**: `application/json`

## Endpoints

### Obtener Todos los Tickets

**GET** `/api/tickets`

Retorna la lista completa de todos los tickets ordenados por fecha descendente.

#### Respuesta Exitosa (200)

```json
[
  {
    "id": 1,
    "numero": "51987654321@s.whatsapp.net",
    "mensaje": "Hola, tengo un problema con mi pedido",
    "estado": "pendiente",
    "fecha": "2024-01-20T15:30:45.000Z",
    "resuelto_por": null,
    "fecha_resolucion": null
  },
  {
    "id": 2,
    "numero": "51912345678@s.whatsapp.net", 
    "mensaje": "¿Cuáles son sus horarios de atención?",
    "estado": "resuelto",
    "fecha": "2024-01-20T14:25:30.000Z",
    "resuelto_por": "Christopher HCE",
    "fecha_resolucion": "2024-01-20T16:10:00.000Z"
  }
]
```

#### Ejemplo de uso con JavaScript

```javascript
fetch('http://localhost:3001/api/tickets')
  .then(response => response.json())
  .then(tickets => {
    console.log('Tickets obtenidos:', tickets);
  })
  .catch(error => {
    console.error('Error:', error);
  });
```

#### Ejemplo de uso con cURL

```bash
curl -X GET http://localhost:3001/api/tickets
```

---

###  Actualizar Estado de Ticket

**PUT** `/api/tickets/:id`

Actualiza el estado de un ticket específico.

#### Parámetros de URL

- `id` (number, requerido): ID del ticket a actualizar

#### Body

```json
{
  "estado": "resuelto"
}
```

#### Estados válidos
- `pendiente`
- `resuelto`

#### Respuesta Exitosa (200)

```json
{
  "message": "Estado actualizado correctamente"
}
```

#### Ejemplo de uso con JavaScript

```javascript
fetch('http://localhost:3001/api/tickets/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    estado: 'resuelto'
  })
})
.then(response => response.json())
.then(result => {
  console.log('Ticket actualizado:', result);
});
```

#### Ejemplo de uso con cURL

```bash
curl -X PUT http://localhost:3001/api/tickets/1 \
  -H "Content-Type: application/json" \
  -d '{"estado": "resuelto"}'
```

---

###  Eliminar Ticket

**DELETE** `/api/tickets/:id`

Elimina permanentemente un ticket específico.

#### Parámetros de URL

- `id` (number, requerido): ID del ticket a eliminar

#### Respuesta Exitosa (200)

```json
{
  "message": "Ticket eliminado correctamente"
}
```

#### Ejemplo de uso con JavaScript

```javascript
fetch('http://localhost:3001/api/tickets/1', {
  method: 'DELETE'
})
.then(response => response.json())
.then(result => {
  console.log('Ticket eliminado:', result);
});
```

#### Ejemplo de uso con cURL

```bash
curl -X DELETE http://localhost:3001/api/tickets/1
```

---

## Códigos de Estado HTTP

| Código | Descripción |
|--------|-------------|
| 200 | OK - Operación exitosa |
| 400 | Bad Request - Datos inválidos |
| 404 | Not Found - Ticket no encontrado |
| 500 | Internal Server Error - Error del servidor |

## Respuestas de Error

### Error 500 - Error del Servidor

```json
{
  "error": "Error al obtener tickets"
}
```

### Error 500 - Error de Actualización

```json
{
  "error": "Error al actualizar estado"
}
```

### Error 500 - Error de Eliminación

```json
{
  "error": "Error al eliminar ticket"
}
```

## Configuración CORS

La API tiene configurado CORS para permitir requests desde cualquier origen. Para producción, se recomienda restringir los orígenes permitidos.

```javascript
app.use(cors()); // Actualmente permite todos los orígenes
```

## Conexión a Base de Datos

La API se conecta a MariaDB/MySQL usando la configuración:

- **Host**: localhost
- **Usuario**: root
- **Contraseña**: (vacía)
- **Base de datos**: bot_whatsapp

## Logging

La API incluye logging de errores en consola para facilitar el debug:

-  Conexión exitosa a la base de datos
-  Errores de operaciones de base de datos
-  Puerto en el que está escuchando la API

## Mejoras Futuras Sugeridas

### Autenticación
```javascript
// Implementar middleware de autenticación
app.use('/api/*', authenticateToken);
```

### Validación de Datos
```javascript
// Usar librerías como Joi o express-validator
const { body, validationResult } = require('express-validator');
```

### Paginación
```javascript
// GET /api/tickets?page=1&limit=10
app.get('/api/tickets', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  // ... lógica de paginación
});
```

### Rate Limiting
```javascript
// Prevenir abuso de la API
const rateLimit = require('express-rate-limit');
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de 100 requests por ventana
}));
```

## Testing

### Ejemplo con Jest y Supertest

```javascript
describe('API Endpoints', () => {
  test('GET /api/tickets', async () => {
    const response = await request(app)
      .get('/api/tickets')
      .expect(200);
    
    expect(Array.isArray(response.body)).toBe(true);
  });
});
```
