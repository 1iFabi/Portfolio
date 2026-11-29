# Pendientes del portafolio

Anotado el 2026-11-29, después de revisar la página completa en computador y celular.

## 1. Celular (lo primero)
- Lista de partidas: la hélice, el corazón y la mandarina se montan uno sobre otro y tapan el título.
- Detalle de una partida: la hélice queda encima del texto.
- Memory Cards: las dos tarjetas se tapan entre sí.
- Idea: íconos más chicos y separados, y el 3D arriba con el texto abajo, sin cruzarse.

## 2. Ícono de Kine Carrasco
- Hoy el "corazón" es una mancha azul que no se reconoce. Rediseñarlo con una forma clara.
- Dejar todos los íconos de proyectos con el mismo acabado (la mandarina es realista y el resto abstracto).

## 3. Pantalla de inicio y logo
- La prueba con `public/logo.png` (logo de PlayStation 2) está solo en local, sin commit: `src/screens/StartScreen.tsx`, `src/screens/BootIntro.tsx`, `src/screens/StartScreen.test.tsx` y el bloque `.start-logo` / `.boot-logo` de `src/index.css`.
- No publicarlo con ese logo, porque es marca registrada de Sony. Hacer un logo propio con el mismo estilo (por ejemplo, "FA" en 3D de colores sobre una base inclinada) o usar solo el nombre.
- El logo está en una sola constante (`LOGO` en `StartScreen.tsx`): cambiar la imagen basta.

## 4. Llegar más rápido a los proyectos
- Hoy son unos 15 s y 6 pasos hasta ver un proyecto.
- Que la intro se salte sola desde la segunda visita.
- Acortar el "Now loading".

## 5. Texto más grande en computador
- Detalle de partida: el texto ocupa una columna angosta y el panel de detalles se lee con esfuerzo.
- Agrandar también la lista de partidas y "Memory Card 1 / Projects".

## 6. Mover el resumen profesional a System Configuration
- Sacarlo de Memory Cards (Browser), donde está hoy como panel plegable (`ProfileSummary` en `src/screens/Browser.tsx`).
- Ponerlo en System Configuration: como opción propia o dentro de About.
- Ajustar el enlace "Professional summary ▸" del About, que hoy lleva a Browser (acción `summary` en `src/state.ts`).

## 7. Detalles chicos
- "Resumen profesional" en Memory Cards casi no se ve (gris sobre gris); se resuelve con el punto 6.
- "Secretos 0/3" en el menú es diminuto.
- En la intro, el nombre sobre los cubos se lee con dificultad.
- El enlace "Professional summary ▸" del About solo funciona con clic, no con teclado.
- Las categorías de Skills no se cambian con las flechas del teclado.
