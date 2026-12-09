# Revisión de seguridad RC5

- Juego sin solicitudes de telemetría ni dependencias JavaScript remotas. Playwright es una dependencia de desarrollo fijada por lockfile; no se incluye en el juego.
- Guardados locales con esquema comprobado, tamaño máximo de 2 MB, valores finitos, límites de inventario, identificación de enemigos, colisiones y coherencia de progresión. Respaldo anterior válido y comprobación después de escribir.
- Migración de RC4 conserva balas, cargadores y progreso; las recompensas de reparación exigen historial consistente y no pueden recogerse como cajas libres.
- Los textos dinámicos se insertan con `textContent` y creación de elementos. Las opciones de ajustes se validan y acotan al rango del control.
- Cachés delimitadas al origen/ruta del juego. No se eliminan cachés de otras apps; no se interceptan POST ni servicios externos. La nueva versión no fuerza una recarga durante una partida.
- No se añaden secretos ni credenciales al repositorio. Los permisos de Pages son mínimos por job y Quality tiene solo lectura.
- El usuario puede editar localStorage: los logros locales no son un sistema antifraude. Borrar almacenamiento elimina partidas. Una cuota llena puede impedir guardar; la UI informa del fallo.
- Revisiones estáticas y pruebas funcionales no constituyen una auditoría de seguridad independiente. La disponibilidad de almacenamiento/PWA depende del navegador.
