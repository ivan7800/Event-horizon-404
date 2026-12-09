# Arquitectura RC5

El juego es estático y no requiere servidor de aplicación. `src/world.js` contiene simulación y validación; `src/render.js`, los dos renderizadores; `src/audio.js`, síntesis Web Audio; `src/main.js`, entrada, menús y persistencia. Los scripts clásicos comparten un ámbito global dentro del documento. Los módulos de simulación y audio exportan una API para Node.

`newState` conserva el esquema 1 y las claves de RC4. El bloque opcional `omega` agrega reparaciones, tutorial, director, estadísticas de tiro y modo. Los campos nuevos de armas se inicializan solo al migrar un estado sin bloque OMEGA; un nuevo estado incompleto se rechaza. Los temporizadores absolutos usan tiempo simulado. No transcurre tiempo en menús.

Las colisiones siguen la cuadrícula, compuertas y objetos sólidos originales. Se abren tres celdas que eran sólidas para pequeños espacios opcionales; no se cierra ninguna celda previamente transitable. La decoración de pared es visual y no añade obstáculos al guardado anterior. Las rutas se comprueban mediante muestreo y pruebas de colisión, no mediante navegación 3D.

La malla estática se genera una vez y se agrupa por cubierta. Cada frame envía solo el grupo actual. La geometría dinámica mantiene el filtro de cubierta/distancia. Las rutas de enemigo se reutilizan durante 0,4 s o hasta cambiar de celda de objetivo/llegar al punto siguiente. La IA sigue siendo sencilla; no hay navegación por conductos ni acústica geométrica.

Los ataques de élite guardan su posición de destino durante la preparación; su resolución usa pruebas distintas de cono, línea, área, embestida o anillo y comprueba visibilidad. El director no inflige daño ni crea enemigos; su presupuesto temporal depende de recursos, sector, descubrimientos y estado del jugador.

`tools/build.py` integra JS, CSS y portada en `JUGAR.html`. El ZIP de `tools/package.py` usa nombres ordenados y fecha fija. Los workflows ejecutan pruebas, comparación del HTML reproducible y pruebas de navegador antes de desplegar. El artefacto de Pages conserva nombre único por ejecución/intento y la comprobación de visibilidad de RC4.
