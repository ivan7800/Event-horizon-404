# EVENT HORIZON 404 — Némesis Reawakened

**1.0.0-rc.5 · candidata de lanzamiento OMEGA. No es GOLD ni un 9,5/10 certificado.**

Survival horror espacial en primera persona, con geometría y sonido procedurales. La estación NÉMESIS-09 emite una grabación de tu muerte fechada mañana. Conserva los doce hitos de campaña, siete sectores, fase temporal y cuatro finales de RC4.

[Jugar](https://ivan7800.github.io/Event-horizon-404/) · [Descargar Windows/Linux](https://ivan7800.github.io/Event-horizon-404/downloads/EVENT-HORIZON-404-RC5.zip) · [Informe de aceptación](docs/OMEGA-REPORT.md) · [Manual](docs/MANUAL.md)

![Ilustración promocional; no es una captura del juego](assets/cover-banner.png)

## Cambios implementados

- Cinco armas: M-09, cortador, rifle de pulsos, escopeta de contención y proyector gravitacional. Modelos WebGL originales, representaciones Canvas, recarga y reservas independientes; daño, alcance, cadencia y utilidad diferenciados.
- Estasis: cuatro segundos de ralentización a objetivos visibles a menos de siete metros; 24 segundos de recarga. Interrumpe preparaciones de ataque, no atraviesa paredes.
- Tres reparaciones opcionales con puzles de energía, presión y radio; conceden las nuevas armas una sola vez. No bloquean la campaña.
- ABYSS DIRECTOR 404: acontecimientos ambientales con frecuencia limitada, descanso tras amenazas cercanas y protección durante situaciones críticas y escenas de la fractura. Sin daño ni apariciones de enemigos arbitrarias.
- Jefes: golpe frontal del Custodio, drenaje del Vigilante, línea energética del Heraldo, embestida de la Réplica y anillo del Ancla con zona segura interior. Dirección fijada durante la preparación, señales en el suelo y recuperación. Se conservan las dos fases de RC1.
- IA: sospecha visual a distancia, retirada del Vacío ante luz cercana, navegación reutilizada durante 0,4 s y colisiones existentes.
- Observatorio panorámico, camillas, siluetas en criogenia, pantallas y raíces orgánicas; dos pequeños espacios opcionales con registro y recursos. No es una reconstrucción completa de la estación.
- Una transmisión escrita por hito de campaña; timbres de disparo y motivos tonales de jefe diferenciados. Audio sintetizado, sin interpretación vocal grabada.
- Tutorial que recuerda acciones, ajustes de sensibilidad, inversión vertical, zona muerta, FOV, texto, contraste, subtítulos ambientales, reducción de destellos/movimiento y vibración opcional.
- Tras descubrir un final: Nueva Partida+ con arsenal y dificultad Pesadilla, supervivencia por oleadas y archivo de criaturas/finales. Selección de capítulos mediante puntos de control seguros realmente guardados en este navegador.
- Culling estático por cubierta: aproximadamente 64–70% menos vértices estáticos enviados por fotograma que dibujar toda la estación. Recuperación del contexto WebGL y preservación de guardados anteriores.

## Ejecutar y desarrollar

Abre `JUGAR.html`, o usa `start-windows.bat` / `start-linux.sh`. No requiere Node ni conexión. Los guardados en `file://` dependen del navegador. La versión web prepara la caché tras la primera visita; deja terminar la instalación y usa la misma URL.

```sh
npm ci
npm test
python3 tools/build.py
python3 tools/browser_smoke.py
python3 tools/browser_ui.py
npx playwright install --with-deps chromium firefox
node tools/browser_omega.cjs chromium
node tools/browser_omega.cjs firefox
python3 tools/capture_scenes.py
python3 tools/package.py
```

Los dos scripts Python de navegador requieren Chrome/Chromium en PATH. Los scripts Playwright son herramientas de desarrollo, no dependencias del juego. `tools/build.py` genera el HTML autónomo con el fondo de menú integrado. `tools/package.py` produce un ZIP reproducible.

## Controles esenciales

WASD / stick izquierdo: moverse. Ratón, flechas / stick derecho: mirar. E / A: interactuar. Clic, Espacio / RT: disparar. R / RB: recargar. 1–5 / LB: armas. Z / B: estasis. Q / LT: escáner. F / X: linterna. Ctrl / R3: sigilo. M / Y: mapa. J / View: diario. H/O / cruceta arriba/abajo: botiquín/oxígeno. K: guardar. Esc / Start: pausa. Los mandos requieren mapeo estándar de Gamepad API; hardware físico pendiente.

## Evidencia y límites

Las capturas de `docs/qa-rc5` proceden del motor real en escenas preparadas; no son partidas humanas. Los informes `.json` distinguen SwiftShader de GPU física. La ilustración promocional se generó por IA y tiene una fidelidad diferente al renderizado del juego. No se utiliza como prueba de calidad gráfica.

Continúan pendientes la partida humana completa, equilibrio de todos los encuentros, GPU y mandos físicos, Steam Deck, controles táctiles, audio escuchado de principio a fin y una reconstrucción artística profunda. Las zonas nuevas son pequeñas; los capítulos siguen siendo hitos, no doce niveles independientes. No se prometen horas de campaña ni 60 FPS. Véase [informe](docs/OMEGA-REPORT.md).

El contenido previo RC1–RC4 se conserva. La campaña, los recursos y las partidas no se transmiten a servicios remotos. El Portal de Apps 404 y sus portadas no se modifican en esta entrega.
