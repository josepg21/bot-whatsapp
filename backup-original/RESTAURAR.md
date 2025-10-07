# 🔄 CÓMO RESTAURAR LOS ARCHIVOS ORIGINALES

## ⚠️ **ANTES DE HACER ESTO:**
- Asegúrate de hacer backup de la versión con WebSockets si la quieres conservar
- Este proceso sobrescribirá los archivos actuales

## 📂 **Archivos que tienes respaldados:**

### 1. **api.js original** 
- ✅ Sin WebSockets
- ✅ Solo rutas API básicas
- ✅ Puerto 3001

### 2. **index.js original**
- ✅ Sin conexión WebSocket
- ✅ Solo inserta tickets en BD
- ✅ Respuestas automáticas básicas

### 3. **php/tickets.php original**
- ✅ Sin Socket.IO
- ✅ Solo JavaScript básico
- ✅ Sin tiempo real

## 🔧 **Pasos para restaurar:**

### Opción A: Manual (Recomendado)
1. Copia `backup-original/api.js` → `api.js`
2. Copia `backup-original/index.js` → `index.js`  
3. Copia `backup-original/tickets.php` → `php/tickets.php`
4. Elimina `public/js/websockets.js` si no lo necesitas

### Opción B: PowerShell (Automático)
```powershell
# Desde la carpeta bot-whatsapp:
Copy-Item "backup-original/api.js" -Destination "api.js" -Force
Copy-Item "backup-original/index.js" -Destination "index.js" -Force  
Copy-Item "backup-original/tickets.php" -Destination "php/tickets.php" -Force
```

## 📋 **Después de restaurar:**

### Archivos que puedes eliminar (si no los necesitas):
- `public/js/websockets.js`
- Las dependencias: `socket.io` y `socket.io-client`

### Para desinstalar dependencias WebSocket:
```bash
npm uninstall socket.io socket.io-client
```

## ✅ **Verificar que funciona:**
1. Ejecuta `node api.js` - Debería mostrar: "API escuchando en http://localhost:3001/api/tickets"
2. Ejecuta `node index.js` - Debería conectar WhatsApp sin mencionar WebSocket
3. Abre el panel web - Debería funcionar como antes (sin tiempo real)

## 🔄 **Diferencias entre versiones:**

| Característica | Original | Con WebSockets |
|----------------|----------|----------------|
| Tiempo real | ❌ No | ✅ Sí |
| Actualización manual | ✅ Sí | ❌ No necesaria |
| Notificaciones | ❌ No | ✅ Sí |
| Animaciones | ❌ No | ✅ Sí |
| Dependencias extra | ❌ No | ✅ Socket.IO |

## 💡 **Recomendación:**
- Si el tiempo real no es crítico: **Usa la versión original** (más simple)
- Si quieres experiencia moderna: **Mantén WebSockets** (más avanzada)

---
**Fecha de backup:** 21/08/2025  
**Autor:** Christopher HCE
