# OMEGA RC5 — evidencia actual

Consultar [OMEGA-REPORT.md](OMEGA-REPORT.md) y `qa-rc5/`. La edición RC5 añade pruebas de munición, migración, herramientas, director, reparaciones, supervivencia y patrones de élite. Las capturas son escenas preparadas del motor. El historial de abajo describe versiones anteriores, no sustituye la aceptación actual.

# Pages deployment reliability

RC4's custom deployment failed after successful tests: the initial artifact lookup returned zero matching artifacts, and retrying the same run created two artifacts named `github-pages`. Pages now separates build and deploy, names artifacts by run ID and build attempt, passes the exact name via the build job output, and checks visibility through the GitHub API before deployment. Failed deploy-only retries reuse the original build artifact. The game code, 142-test suite, browser checks and reproducible build requirements are unchanged. Deployment success must be confirmed on the new main commit.

# RC4 browser acceptance

The `tools/browser_ui.py` gate drives the actual application in Chromium over a local HTTP server: start, scanner, journal, two manual saves, corrupt primary, load backup, persist quality settings, stop HTTP origin and reload via the service worker. Pointer capture is stubbed for automation, and the UI uses Canvas 2D; GPU and physical input remain unverified. Consult the current Actions log for results.

# RC4 candidate

New tests cover storage corruption, invalid snapshots, quota failure, weapon timers, quality bounds, scope-limited offline cache and request filtering. CI software Chromium rendering remains required. Browser cache unit tests do not alone certify offline navigation, GPU performance or human completion. Hardware and balance acceptance outstanding.

# RC3 candidate

New tests exercise optional investigation availability, one-time rewards, progression-independent clues, save validation, scanner cooldown and event uniqueness. Actual CI and browser results must be checked on the current commit. Physical hardware and full human campaign remain unverified.

# RC2 candidate

New tests cover eight enemy profiles, living/corpse/attack mesh geometry, orthonormal tube frames, first-person weapon geometry and movement, and industrial material IDs. These are geometry/math tests; they do not prove actual shader compilation, physical GPU rendering, frame rate or visual quality. Gameplay unchanged. Browser and hardware acceptance remain outstanding.

# RC1 candidate

New regression suite covers routing, difficulty migration, checkpoint eligibility and elite profiles. CI results must be checked on the actual commit. Physical GPU, controller, complete playthrough, subjective balance and browser persistence still require validation. No commercial quality claim.

# QA — v0.9.0 Voices from the Void

- 107/107 pruebas Node: 94 heredadas y 13 nuevas. Casos de mezcla por sector, tensión, oxígeno, cordura, fase, paneo, mute, pausa, límites de voces, señales de transición y ausencia de Web Audio. Los tests del motor usan nodos simulados; no son pruebas acústicas.
- Chromium headless (Canvas 2D), HTML autónomo con instrumentación de prueba para acceder al motor: AudioContext running, señal RMS medida antes del compresor 0.04298 en juego y 0 en pausa, desactivación/reactivación completa, controles de música 0.20 y efectos 0.35 verificados en AudioParam. Cero excepciones JS observadas. No se utilizó hardware de audio físico; se habilitó autoplay en el entorno de prueba.
- Audio procedural original, no banda sonora grabada. Los susurros son ruido filtrado y los ecos son señales sintéticas; no hay interpretación vocal, reverberación geométrica, HRTF ni oclusión acústica. No se ha hecho escucha humana de toda la campaña ni verificado balance artístico. No se añadieron fases exclusivas de jefes. Los controles de volumen no persisten entre sesiones.
- Pendientes de v0.8: GPU física / WebGL, mando físico, partidas completas con enemigos activos, duración y balance, persistencia real, publicación GitHub Pages.

## QA histórico (v0.8)

# QA — v0.8.0 The Némesis Incident

- 94/94 pruebas Node: 76 heredadas y 18 nuevas. `docs/test-results.txt` conserva la salida de la última ejecución.
- Se comprueban 18 identificadores únicos, posiciones de patrulla y objetivos libres, accesibilidad por cuadrícula de ambas cubiertas, seguimiento de élite, daño con el arma real, soporte vital, reservas únicas, desbloqueos, cuatro finales, migración y validación de guardado.
- Las pruebas de los cuatro finales emplean estados preparados y neutralización directa de élites; no equivalen a cuatro partidas completas ni a un test de equilibrio.
- Chromium headless, HTML autónomo con almacenamiento simulado y enemigos neutralizados: acceso desde el núcleo a Contención, HUD, guardado, elección de evacuación, transición a capítulo 12 y final El último ingeniero. Canvas 2D; cero excepciones JS observadas en los tres escenarios preparados. No se valida persistencia real.
- Nuevos sectores son cubiertas separadas con transición instantánea y geometría procedural, no ascensores animados. Cinco élites comparten el comportamiento de IA base; no son jefes con fases exclusivas. 18 enemigos individuales, ocho arquetipos, no 18 especies distintas. Se mantienen dos armas. No hay nuevas grabaciones ni misión de escolta.
- Pendiente: GPU física / WebGL, mando físico, captura de puntero real, partidas completas con todos los enemigos activos, duración, balance de suministros, calidad comercial y publicación GitHub Pages. No se garantiza campaña de 8–12 horas ni nota 9,5/10.
