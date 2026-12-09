# Informe de aceptación OMEGA · RC5

Fecha: 9 de diciembre de 2026. Base: `e1ec2658c7478e25fa0dca860b12349a06f3f72e`, RC4 y corrección de Pages, PR #5. No había PR abiertos al comenzar. El último despliegue de esa base había terminado correctamente.

## Resultado

Candidata **1.0.0-rc.5 — Némesis Reawakened**. Se implementan sistemas reales y se conserva la campaña, pero **no se cumplen todos los requisitos de COMPLETE EDITION 1.0 GOLD**. No basta con pasar pruebas para asignar 9,5/10.

## Implementación

| Área | Cambios comprobables | Límite pendiente |
|---|---|---|
| Arsenal | Tres armas nuevas, cinco modelos, reservas, recargas, daño y control diferenciados | Balance humano; no modelos de calidad comercial |
| Herramientas | Estasis con alcance/visibilidad/recarga; golpe de emergencia sin munición; tres reparaciones con recompensas únicas | Escáner sigue siendo el de RC3 |
| Jefes | Cinco formas de ataque, dirección fijada, señales de suelo, recuperación; dos fases previas | Encuentros todavía compactos, sin destrucción ambiental |
| IA | Sospecha distante, retirada del Vacío ante luz, caché de navegación | No conductos, emboscadas de cadáveres ni percepción acústica por materiales |
| Mundo | Ventana panorámica, decoración médica/industrial/orgánica; dos pequeños espacios con contenido | No se reconstruyen los siete sectores ni se añaden grandes niveles |
| Historia | Doce transmisiones en el diario, nuevo registro opcional y textos de reparaciones | Doce hitos siguen sin equivaler a doce capítulos extensos; duración sin medir |
| Director | Reglas de descanso, recursos, combate cercano, ubicación y seguridad narrativa | Aparición del Observador del director es descrita, no una nueva criatura animada |
| Audio | Timbres de cinco armas, motivos de cinco jefes, pasos por sector | Síntesis; sin voces interpretadas, HRTF ni evaluación auditiva humana completa |
| UX | Menú con portada, tutorial por acciones, ajustes persistentes, navegación de menú con mando estándar | Táctil no implementado; ergonomía física pendiente |
| Rejugabilidad | NG+, supervivencia real, finales locales, fichas y capítulos guardados | Fichas textuales, sin galería 3D ni sistema amplio de logros |
| Motor | Malla por cubierta, pausa reducida, pérdida/restauración WebGL | No sombras físicas ni LOD completo; GPU física sin probar |
| Distribución | PWA, HTML autónomo, ZIP reproducible, arte promocional y guion | No tráiler grabado ni instalador nativo |

## Verificación

- 142 pruebas de partida conservadas; se amplía la comprobación de modelos de dos a cinco armas y la de caché para incluir la portada. No se eliminan pruebas.
- 168 pruebas Node superadas localmente tras las nuevas funciones. Nuevos casos: migración RC4 sin campos OMEGA, munición, puzles/recompensas, estasis, seguridad del director, tutorial, navegación, patrones de élite, audio y supervivencia.
- Chromium 131 headless: shaders WebGL y Canvas superan el smoke test. Capturas reales en SwiftShader, sin GPU física.
- Firefox 153: once grupos de aceptación de UI, guardados/respaldo, ajustes, reparación real por botones, NG+, inicio de supervivencia, archivo y recarga offline con servidor detenido; cero errores de página en la ejecución registrada.
- Los cuatro finales existentes se prueban con estados preparados y neutralización directa de élites. Los tests de movimiento continuo previos cubren la misión original. **No se ha completado una campaña humana con todos los enemigos activos.**
- Capturas de `qa-rc5` revisadas visualmente. Se corrigieron marcadores que tapaban al Custodio y cámaras de prueba en colisión. Los JSON identifican escena preparada y renderizador.
- La descarga inicial de Chromium por el CDN principal falló; el smoke y capturas locales usaron headless shell 131. Su navegación CDP interactiva falló en este entorno. Se usa Firefox para UI local; Chromium UI se exige en Actions antes de fusionar.
- Actions y Pages: la evidencia final debe consultarse en la PR y ejecución asociadas al commit publicado. No confundir los resultados de la base RC4 con los de RC5.

## Rendimiento

Malla estática aproximada: 482.394 vértices después del pulido. Envío por cubierta: 174.120 / 161.328 / 146.946; reducción aproximada del 64%, 67% y 70% respecto a enviar toda la estación. El número exacto y los tiempos están en los JSON generados.

Medición de ocho llamadas de dibujo con `gl.finish()` por escena, 1280×720, SwiftShader. Incluye CPU y espera de GPU por software; no representa FPS sostenidos, sesiones largas, percentiles estadísticos robustos ni rendimiento físico. Los primeros fotogramas tienen compilación/calentamiento. No se afirma 60 FPS estables ni ausencia de fugas durante horas.

## Valoración provisional del desarrollador

Opinión basada en código, pruebas y capturas; no son valoraciones de jugadores. La falta de partida humana y hardware limita especialmente las notas de jugabilidad y rendimiento.

| Categoría | Peso | Nota provisional | Motivo |
|---|---:|---:|---|
| Gráficos/dirección | 15% | 6,5 | Coherencia industrial y modelos propios; repetición y geometría sencilla |
| Jugabilidad/combate | 20% | 7,0 | Arsenal y herramientas funcionales; equilibrio completo sin verificar |
| Historia | 10% | 6,5 | Pistas y cuatro consecuencias; escenas todavía breves |
| Atmósfera/audio | 15% | 7,0 | Director y síntesis adaptativa; falta escucha de campaña |
| IA | 10% | 6,5 | Estados y navegación funcionales; comportamiento limitado |
| Exploración/puzles | 10% | 6,0 | Tres reparaciones y archivos; poco crecimiento espacial |
| UI/accesibilidad | 5% | 7,5 | Ayudas y opciones operativas; hardware/táctil pendientes |
| Rendimiento/estabilidad | 10% | 6,5 | Pruebas y reducción de geometría; medición solo por software |
| Rejugabilidad | 5% | 6,5 | NG+, oleadas y finales; falta calibrar interés a largo plazo |

**Ponderación provisional: 6,675/10 (6,7 redondeado).** No es 9,5 y no se presenta como GOLD.

## Próxima aceptación necesaria

1. Partida humana completa desde nueva partida, sin estados preparados, con registro de bloqueos, recursos y duración.
2. Medidas en Windows y Linux Mint físicos; mando Xbox/PlayStation y Steam Deck.
3. Rediseño espacial y visual más profundo, animaciones/siluetas menos uniformes y encuentros con más variedad ambiental.
4. Escucha y ajuste de mezcla, legibilidad de pistas, ritmo y duración por hito.
5. Sesiones prolongadas, actualización desde una instalación RC4 real y prueba de almacenamiento con cuotas del navegador.

La versión solo se fusiona tras Quality satisfactorio; Pages debe verificarse después de la fusión. Los informes futuros deben actualizar estas limitaciones con pruebas reales, sin convertirlas en afirmaciones por cambiar el número de versión.
