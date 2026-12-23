---
name: motion-choreography
description: Aplica y refina coreografías de movimiento, scroll y microinteracciones con criterio de dirección de arte, rendimiento a 60fps y accesibilidad.
---

# Motion Choreography

## Cuándo usar
- Al añadir o pulir animaciones en una landing ya terminada.
- Al elegir efectos de scroll o interacción para una pieza nueva.

## Principios clave
- **Una técnica estrella por proyecto:** elige un protagonismo visual principal (p. ej., *pin + scrub*, *callouts anclados*, *comparador de escala* o *configurador en vivo*). Si mezclas cinco efectos pesados, ninguno destaca.
- **Variación sin fatiga:** no repitas la misma entrada en todas las secciones; reserva efectos teatrales (*título detrás del objeto*, *barrido de color*, *iris*, *cortina*, *partículas*, *cursor como luz*) para momentos puntuales.
- **Respeto al stack y a medios:** usa CSS transforms/`clip-path`/scroll-driven animations o librerías ya presentes antes de meter WebGL/Three.js en sitios comerciales. Incluye `lazy` loading y fallback estático.

## Catálogo de referencia (mapeo rápido)
- **Profundidad y foco:** título detrás del objeto, callouts anclados, corte/arquitectura, zoom de escala.
- **Recorrido:** pin + scrub, scrollytelling, cámara con scroll, galería horizontal, línea de tiempo.
- **Transiciones y superficies:** barrido de color, cortina, iris, tarjetas que se apilan (sticky stacking), marquee.
- **Utilidad:** configurador en vivo, morphing funcional, texto por letras (solo en titulares cortos).

## Checklist antes de cerrar
- [ ] `prefers-reduced-motion: reduce` desactiva desplazamientos bruscos y mantiene legibilidad.
- [ ] Solo se animan propiedades baratas (`transform`, `opacity`) cuando es posible.
- [ ] Cero bloqueos de scroll en móvil ni tap targets tapados por elementos `sticky`/`fixed`.
- [ ] En landings ya hechas, el cambio mejora lectura o acción sin romper eventos de analítica ni enlaces existentes.
