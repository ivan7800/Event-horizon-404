# EVENT HORIZON 404 — Quality Assurance v1.0.0-rc.4

RC4 adds validated manual and checkpoint saves with a previous-good backup, weapon timer preservation, graphics quality selection, reduced paused rendering, deck/distance filtering for dynamic WebGL objects, a scoped offline PWA shell, and keyboard focus improvements. The first successful online visit prepares offline files; use the same URL after installation. Offline availability depends on browser cache storage. Local JUGAR.html remains standalone. Quality gates cover simulation, save corruption, service-worker policies, reproducible build and software Chromium render. Physical GPU, controller and full human campaign remain acceptance tasks.


Three optional investigations in the existing decks, each with a separate clue, keypad puzzle, one-time resource reward and an epilogue addition. Violet markers on the map identify accessible investigation objects. Complete them before leaving each deck; they never gate the main campaign. Six location-triggered paranormal events add radio messages, a transient apparition and sanity loss. Q / LT activates a six-second scanner revealing nearby hostile contacts on the map, with a 22-second cooldown and noise tradeoff. Save migration preserves old campaigns. No new rooms, physical weapons, recorded speech, or measured campaign length.


RC2: eight original procedural low-poly creature profiles, oriented articulated limbs, armor, visors and visible elite windups; both original weapons have a separate WebGL first-person mesh pass with recoil and reload motion. Canvas retains its SVG weapon overlay and receives enhanced creature sprites and vignette. Additional ceiling pipes, brackets and floor grates; new alloy and organic surface shaders; upgraded black-hole viewport. Lighting remains approximate and contact shadows are stylized, not real projected shadows. No new weapons, rooms or simulation rules. WebGL shader execution and visual quality require browser/GPU QA.


RC1 adds three difficulty modes (incoming damage and oxygen consumption), a navigation route with accessible door guidance, an introductory equipment objective, saved audio/accessibility options, and safe automatic chapter checkpoints in a separate slot. New games replace only the automatic checkpoint; manual saves are preserved. Difficulty is fixed for the current campaign and stored in saves; legacy saves default to normal. Five elites have distinct telegraphed attacks and an enraged second phase at half health; evade or interrupt windups with fire. The Warden drains oxygen and the Anchor reduces sanity. No new weapons or fully animated bosses yet. Navigation is sampled and may fall back to straight-line guidance if no safe path is found. GitHub Pages is the official deployment.


Survival horror espacial FPS independiente, NÉMESIS-09, año 2187. Esta versión amplía la demo anterior hasta una campaña compacta con doce hitos, siete sectores principales, una fractura temporal, 18 enemigos individuales de ocho arquetipos y cuatro finales. No es una campaña de 8–12 horas verificada ni la edición GOLD.

## Audio v0.9 — Voices from the Void

El motor `src/audio.js` sintetiza siete ambientes tonales originales, sin archivos de terceros ni descargas. La mezcla reacciona al sector, persecución, cordura, fase temporal, oxígeno y carrera. Contiene pasos metálicos con reflejo sintético, respiración, latidos, alarmas, interferencias, compuertas y recarga. Los ocho arquetipos tienen distintas frecuencias y las criaturas emiten sonidos panoramizados por posición y distancia. Los ecos de radio y susurros son texturas de ruido filtrado, no palabras ni voces humanas grabadas. No hay HRTF ni simulación acústica de paredes.

En el menú de pausa puedes ajustar el volumen general, música y efectos por separado o desactivar todo el audio. El menú, terminales y finales silencian los canales. Los ajustes de volumen duran durante la sesión, no se guardan al cerrar el navegador. Si Web Audio no está disponible, el juego continúa sin sonido. No se modifican las reglas de supervivencia, IA ni formato de guardado de v0.8.

Pruebas: `npm test` (107 casos), `python3 tools/build.py` para regenerar JUGAR.html. El archivo autónomo sigue funcionando sin instalación.

## Campaña v0.8

Tras estabilizar la fractura y acceder al núcleo original, la campaña continúa en Contención y Horizonte. Las cubiertas están separadas físicamente y se accede mediante transiciones instantáneas de ascensor. Neutraliza a los cinco enemigos de élite para desbloquear objetivos; las amenazas secundarias son evitables. La liberación opcional de una cápsula y dos decisiones finales cambian el desenlace. La avería de soporte vital consume oxígeno en parte de Contención hasta repararla. El mapa y el indicador apuntan al enemigo de élite activo y después al terminal correspondiente. Se han añadido cinco reservas finitas de suministros y dos documentos opcionales. Se conservan las dos armas originales.

Las élites tienen estadísticas, colores y siluetas básicas diferenciadas, pero comparten la IA de patrulla/persecución y ataque de proximidad. Los doce capítulos son hitos de progresión sobre tres cubiertas y la fase temporal, no doce niveles independientes. No se ha medido duración ni equilibrio con una partida humana completa.

## Novedades visuales

Seis paletas de materiales por zona, paneles con remaches, desgaste procedural, franjas de peligro, superficies de terminales animadas, detalles de reactores y criogenia. El modo Canvas también incorpora panelado, variación cromática y perspectiva de suelo y techo. No se utilizan texturas externas ni se afirma iluminación física, sombras proyectadas o modelos de calidad comercial.

## Ejecutar

Extraer el ZIP y abrir **JUGAR.html** con un navegador moderno (Chrome/Edge/Firefox). No necesita instalar Node, Python ni descargar recursos. También se incluyen `start-windows.bat` y `start-linux.sh`. En Linux, si hiciera falta: `chmod +x start-linux.sh && ./start-linux.sh`.

Si la política del navegador bloquea archivos locales, desde el directorio del juego ejecutar `python3 -m http.server 8080 --bind 127.0.0.1` (Windows: `py -m http.server 8080 --bind 127.0.0.1`) y abrir `http://127.0.0.1:8080/`.

WebGL es el renderizador principal; se puede forzar el modo alternativo añadiendo ?renderer=canvas a la URL. si el contexto no está disponible, se usa un raycaster Canvas 2D de fidelidad inferior. Para el ratón, permitir captura del puntero; las flechas permiten mirar sin captura. No requiere conexión tras extraer el ZIP.

## Controles

- WASD: movimiento; ratón o flechas: mirar; Mayús: correr.
- E: interactuar cuando aparezca el aviso; F: linterna; M: mapa; Esc: pausa.
- Mando estándar: stick izquierdo, stick derecho, A: interactuar, X: linterna, Y: mapa, pulsación stick izquierdo: correr, Start: inicio/pausa/continuación. Mando físico no verificado.

El mapa señala el objetivo en naranja y al jugador en verde. La flecha superior indica el rumbo directo hacia el objetivo, no una ruta libre de obstáculos. Los efectos de visor pueden desactivarse desde el menú. Para el primer objetivo, desde la llegada gira hacia el norte, dirígete a la columna de acceso izquierda y abre la compuerta de servicio. Activa la consola de ingeniería y resuelve el circuito; recibirás automáticamente una autorización. Abre el laboratorio, recupera el informe de criogenia indicado por el mapa y calibra la anomalía. Entra en la fractura temporal del laboratorio, estabiliza el eco y vuelve por el portal; baja por observación y utiliza la consola del núcleo para acceder a Contención. Sigue los objetivos y la flecha. Los demás registros son opcionales.

## Desarrollo y publicación

- `npm test` (Node 22): pruebas de simulación, incluida misión completa por movimiento continuo.
- `python3 tools/build.py`: genera HTML autónomo reproducible.
- `src/world.js`: simulación, mapa y objetivos; `src/render.js`: WebGL y compatibilidad; `src/main.js`: controles, HUD y audio.
- Workflows de CI y GitHub Pages incluidos. Crear repositorio nuevo, subir el contenido a `main`, elegir Settings > Pages > Source > GitHub Actions. La versión anterior está publicada en GitHub Pages.

## Procedencia

Inspirado técnicamente en el enfoque procedural del ZIP Hypersignal (commit 3f4ba4d91de6498a3a3244d374bab00ee5aecfc0), inspeccionado para determinar qué conceptos sirven. El ZIP de origen no incluye LICENSE. Por ello, esta entrega implementa código, geometría, shaders y audio nuevos sin copiar archivos ni recursos de Hypersignal. El original permanece intacto. No se afirma reutilización directa de su código. Antes de incorporar módulos originales, aclarar sus derechos. El nombre es provisional: verificar disponibilidad de marca y posibles conflictos antes de publicación comercial.

## Límites

Consultar `docs/QA.md`. No es la versión GOLD. La siguiente fase se centrará en audio, ambientación y diferenciación de encuentros.

## Supervivencia y controles nuevos

- Gira hacia el equipo de rescate al comenzar y usa E para recoger la M-09, munición y recursos. El cortador está en una caja de la galería de servicio.
- 1/2 equipan armas, Espacio o clic con puntero capturado dispara, R recarga, H usa botiquín, O recarga oxígeno, I abre el inventario en pausa y K guarda.
- Mando estándar: RT dispara, LB cambia arma, RB recarga y cruceta arriba/abajo usa botiquín/oxígeno. Sin prueba con hardware físico.
- Tras recuperar la energía, observación y criogenia consumen oxígeno. A cero oxígeno se pierde salud. El oxígeno se recupera en zonas seguras. Correr consume resistencia.
- Las placas naranjas siguen siendo blancos opcionales; las criaturas hostiles aparecen según el progreso. Las armas se representan mediante SVG original superpuesto, no modelos 3D.
- El menú permite guardar/cargar una partida local. No se sobrescribe al reiniciar hasta guardar explícitamente. Requiere localStorage disponible; en file:// depende del navegador. Se recomienda servir por HTTP local si no funciona. Los estados de muerte y final no se guardan.

## The Infected

- Desfasado: 65 PS, detección visual, persecución. Simbionte: 105 PS, más resistente y lento. El Vacío: 80 PS, oído predominante y movimiento rápido. Cuatro encuentros en la cubierta original; v0.8 añade otros catorce.
- Ctrl (R3 mantenido en mando): paso silencioso, menor velocidad y ruido. F: apagar linterna reduce detección visual. Las criaturas investigan el último ruido y vuelven a patrullar si pierden contacto. No atraviesan paredes o puertas cerradas.
- Disparos, carrera y pasos generan ruido. El sonido no se propaga por paredes ni conductos. La navegación usa una cuadrícula y colisiones, no navegación tridimensional avanzada.
- Los guardados v0.4 se pueden recuperar con enemigos reinicializados; los nuevos conservan posición, vida, modo y bajas.
- Criaturas procedurales estilizadas, no modelos comerciales.

## Lost Memories

- J abre el diario; también desde el menú de pausa. En mando estándar, View abre el diario, cruceta mueve el foco, A confirma y B cierra. Tab y Enter permiten navegar con teclado.
- Dos puzles obligatorios: circuito de tres interruptores y clave numérica de tres dígitos. El informe obligatorio se indica en el mapa tras restaurar energía. Los errores no consumen recursos ni bloquean la partida.
- La autorización de nivel 2 se incorpora automáticamente al resolver el circuito; no requiere recoger un objeto aparte.
- Cuatro registros persistentes, con dos documentos opcionales que modifican el epílogo. La v0.8 añade una cápsula opcional; los registros siguen siendo textos, no grabaciones de voz.
- En v0.6 la consola ofrecía dos finales de demo. En v0.8 esa consola abre las nuevas cubiertas; cuatro finales se alcanzan al terminar la campaña. Las interfaces pausan la simulación por accesibilidad y equilibrio; no consumen oxígeno.
- Los guardados antiguos migran los permisos y calibraciones correspondientes al progreso previo. Se conserva el formato y la clave de almacenamiento.

## Beyond Physics (v0.7)

- El campo gravitatorio cerca de la anomalía reduce la velocidad y atrae al jugador sin atravesar sólidos. La cordura baja en la anomalía y en la fractura; se recupera fuera de ellas.
- Tras la calibración, entra en el portal violeta. La fractura reutiliza un compartimento existente con barreras físicas propias, en vez de crear un mapa independiente. El eco 099 elimina la barrera central y muestra al Observador. Regresar antes de estabilizarlo permite volver a entrar.
- La presencia del Observador es visual, sin ataques. La cordura baja muestra una aparición y un filtro opcional, sin impedir completar la campaña. No hay gravedad de seis ejes, inversión de controles ni desplazamiento por paredes.
- El eco se guarda en el diario. Guardado compatible con v0.6; las partidas antiguas de etapa 2 deben estabilizar el eco antes del final. Las criaturas de la estación se conservan y no actúan durante la fase temporal.
