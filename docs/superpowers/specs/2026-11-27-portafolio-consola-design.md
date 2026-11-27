# Portafolio estilo consola retro — Diseño

Fecha: 2026-11-27 · Autor: Fabián Ayala · Estado: borrador para aprobar

## Intención

Un portafolio web personal que se siente como encender una consola de sexta generación
(PS2) y navegar su menú de sistema. Cada sección del portafolio es una "partida guardada"
o un ajuste del sistema. Lo que debe recordar quien lo vea: **la creatividad** de haber
convertido un portafolio en esa experiencia nostálgica.

Público principal: reclutadores (pasantía profesional, Ing. Civil en Computación UOH).
También lo mostrará Fabián en persona.

## Metas

- Intro de arranque nostálgica con sonido, seguida del menú de sistema.
- Explorador de memory cards en 3D: íconos de partidas girando, niebla, ambiente azul oscuro,
  panel de información, transiciones lentas.
- Contenido del CV reinterpretado con la metáfora de consola (no copiado tal cual).
- Easter eggs relacionados con Fabián.
- Rápido: el reclutador ve su nombre y rol en segundos; la intro se puede saltar.
- Contenido fácil de cambiar (va a evolucionar).

## No-metas

- Réplica exacta de los assets de Sony: logos, sonido original, animación cuadro a cuadro,
  tipografías propietarias. Se busca la misma sensación con piezas propias.
- Backend, CMS, login, analítica.
- Blog.

## Anti-metas (fallaría aunque funcione)

- Que el reclutador no encuentre quién es Fabián o cómo contactarlo en menos de ~15 s.
- Que cargue lento o tironee en un notebook común.
- Que se vea como plantilla genérica de portafolio.

## Restricciones

- Sitio estático público.
- Los navegadores bloquean el audio hasta la primera interacción → pantalla "Presiona START".
- Debe funcionar en notebook (principal) y abrir decentemente en celular.

## Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| **A. Vite + React + TS + React Three Fiber (+ drei, GSAP)** — elegido | Stack que Fabián ya usa (GenomIA); React para menús/paneles, R3F para 3D; fácil de iterar | Three.js ~150 KB gz → se precarga detrás de "Presiona START" |
| B. Vite + Three.js sin React | Más liviano, control total | Menús y navegación a mano; más lento de cambiar |
| C. Solo CSS 3D | Lo más liviano | Sin niebla/brillo/profundidad: pierde la sensación |

Elegido A por Fabián, por usar su stack y permitir el 3D completo.

## Estructura (decidida con Fabián)

1. **Pantalla START**: negro, texto "Presiona START" (clic / Enter / toque). Mientras tanto se
   precarga la escena 3D.
2. **Intro de arranque** (~6–8 s): vacío oscuro, partículas, formas/torres flotando, luz azul,
   pad de sintetizador grave que crece + brillo metálico, silencio, fundido al menú.
   Saltable con cualquier tecla. Se salta automáticamente en visitas siguientes (localStorage).
3. **Menú principal**: dos opciones — *Explorador* y *Configuración del sistema*. Nombre y rol
   de Fabián visibles desde aquí.
4. **Explorador → Memory Card 1 · Proyectos**
   - GenomIA (partida estrella; "trofeo": Ganador ANID IDeA I+D 2026).
   - Kine Carrasco (freelance, landing React/Vite/Tailwind).
5. **Explorador → Memory Card 2 · Experiencia**
   - Sonda S.A. (automatización de diagnóstico de 15 servidores, herramienta Excel+SQL).
   - Ayudantías UOH (Arquitectura de Computadores 27 alumnos, Base de Datos 42).
   - Starbucks Machalí ("modo difícil: horas pico").
6. **Configuración del sistema · Quién soy**
   - Idioma del sistema: Español / English C1 / Português básico.
   - Hardware: stack (React, Vue, Django, Laravel, TS, Python, SQL…).
   - Info del sistema: nombre, UOH, Machalí, "versión 2026" (egreso).
7. **Easter eggs** (iniciales): combinación de teclas → consola MIPS; café escondido (Starbucks).
   Más se agregan con el tiempo.

Al abrir una partida: el ícono pasa al frente y un panel muestra título, fechas, qué hizo,
resultado/logro, tecnologías y enlaces.

## Decisiones del builder (propuestas de Claude, revisables)

- **Contenido** en un único archivo de datos tipado (`src/content.ts`) para cambiar textos sin
  tocar componentes.
- **Íconos 3D**: geometría hecha con código primero (liviana); modelos `.glb` comprimidos
  (Draco/meshopt) solo si alguno lo necesita.
- **Sonido**: sintetizado con Web Audio API, sin archivos de audio. Botón de silencio.
- **Animación**: GSAP para la línea de tiempo de la intro y transiciones; `useFrame` de R3F para
  movimiento continuo (giro de íconos, partículas).
- **Controles**: teclado (flechas, Enter, Esc), mouse y toque. Mando (Gamepad API) opcional después.
- **Rendimiento**: carga diferida de la escena; `dpr` limitado a 2; calidad reducida
  automáticamente en equipos lentos (drei `PerformanceMonitor`); objetivo 60 fps en notebook.
- **Accesibilidad**: `prefers-reduced-motion` acorta la intro y quita movimiento; contenido
  también como texto real (no solo dentro del canvas); enlace directo a CV en PDF.
- **Celular**: misma estructura, 3D simplificado.
- **Hosting** (decidido con Fabián): Vercel, sitio estático. Coolify descartado: requiere un
  servidor propio (VPS) que mantener, innecesario para un sitio estático.

## Idioma (decidido con Fabián)

- Sitio bilingüe **español / inglés**. El ajuste *Idioma del sistema* cambia el idioma de todo
  el sitio (menús, contenido, intro). Todo el contenido se escribe en ambos idiomas en
  `src/content.ts`.
- Idioma inicial: **inglés** (decidido con Fabián); se cambia a español desde el ajuste. La
  elección se guarda en localStorage. Português aparece en la lista como "básico", no seleccionable.

## Contacto público (decidido con Fabián)

- Correo, GitHub, LinkedIn y CV en PDF descargable. **Sin teléfono.**
- El PDF publicado debe ser una versión sin teléfono (el CV actual lo incluye).

## Lo que queda al builder

Diseño visual exacto (paleta, tipografía libre de licencia, tiempos finos), forma de cada ícono,
textos finales, mecánica precisa de los easter eggs.
