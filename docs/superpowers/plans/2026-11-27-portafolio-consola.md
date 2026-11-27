# Portafolio estilo consola retro — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Portafolio web bilingüe que arranca como una consola retro (START → intro → menú de sistema → memory cards en 3D) con el contenido de Fabián.

**Architecture:** SPA Vite + React + TS. Una máquina de estados pura decide la pantalla actual; los textos y paneles son DOM real (accesible, testeable); el 3D (R3F) es una capa de fondo cargada de forma diferida. Todo el contenido vive en un archivo de datos bilingüe.

**Tech Stack:** Vite 8, React 19, TypeScript, @react-three/fiber 9, @react-three/drei 10, three 0.187, GSAP 3.15, Vitest 5 + Testing Library + jsdom. Deploy: Vercel (estático).

**Spec:** `docs/superpowers/specs/2026-11-27-portafolio-consola-design.md`

## Global Constraints

- Ningún asset de Sony: sin logos, sin sonido original, sin tipografías propietarias, sin animación copiada cuadro a cuadro. Sensación propia: vacío oscuro, niebla, luz azul, formas flotando.
- Idioma inicial `en`; se cambia a `es` desde *Idioma del sistema*. Portugués aparece como "básico", no seleccionable. Clave localStorage: `lang`.
- Contacto público: correo, GitHub, LinkedIn, CV PDF. **Nunca teléfono** (ni en contenido ni en el PDF publicado).
- Intro 6–8 s, saltable con cualquier tecla/clic; no se repite en visitas siguientes (localStorage `bootSeen=1`).
- Nombre y rol visibles desde el menú principal.
- Todo texto de contenido existe como DOM, no solo dentro del canvas.
- Audio sintetizado con Web Audio API, sin archivos de audio; botón de silencio (localStorage `muted`).
- 3D: `dpr={[1, 2]}`, drei `PerformanceMonitor` para bajar calidad, `prefers-reduced-motion` acorta intro y quita giro.
- En tests, jsdom no tiene WebGL: los módulos de `src/scenes/` se mockean con `vi.mock`.
- Commits sin trailers de co-autoría.

## Review Focus

1. **Sin WebGL** (navegador viejo, GPU bloqueada): el sitio salta la intro 3D y muestra el menú solo-DOM, contenido completo y navegable. → test en Task 5.
2. **localStorage bloqueado** (Safari privado): lecturas/escrituras en try/catch, se usan valores por defecto, nada se cae. → test en Task 2.
3. **AudioContext no disponible o suspendido**: el sitio sigue mudo sin errores. → test en Task 4.
4. **Teclas repetidas durante transiciones** (Enter mantenido en START, skip doble): una sola navegación. → test en Task 3.
5. **Traducción faltante**: todo `Localized` tiene `en` y `es` no vacíos. → test en Task 2.

---

## Estructura de archivos

```
src/
  main.tsx, App.tsx            montaje y enrutado por estado
  content.ts                   contenido bilingüe tipado (único lugar de textos)
  i18n.tsx                     LanguageProvider, useLang
  storage.ts                   get/set seguros sobre localStorage
  state.ts                     máquina de estados de pantallas (pura)
  audio/bootSound.ts           síntesis del sonido de arranque
  webgl.ts                     detección de WebGL
  screens/StartScreen.tsx      "Press START"
  screens/BootIntro.tsx        envoltorio DOM de la intro (skip, timing)
  screens/MainMenu.tsx         menú principal + HUD con nombre/rol
  screens/Browser.tsx          explorador de memory cards
  screens/SaveDetail.tsx       panel de una partida
  screens/Settings.tsx         configuración del sistema
  scenes/Stage.tsx             Canvas R3F persistente, ambiente (niebla, fondo, partículas)
  scenes/BootScene.tsx         animación 3D de la intro (GSAP)
  scenes/SaveIcon.tsx          ícono 3D procedural de una partida
  easter/useKeySequence.ts     detector de secuencias de teclas
  easter/MipsConsole.tsx       consola MIPS de juguete
public/cv.pdf                  CV sin teléfono (lo entrega Fabián)
```

---

### Task 1: Proyecto base

**Files:**
- Create: proyecto Vite `react-ts` en la raíz del repo (conservar `README.md`, `docs/`), `vitest.config.ts` (o bloque `test` en `vite.config.ts`), `src/test/setup.ts`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `npm run dev | build | test`; `App` exportado por defecto desde `src/App.tsx`.

- [ ] **Step 1:** `npm create vite@latest . -- --template react-ts`, luego `npm i three @react-three/fiber @react-three/drei gsap` y `npm i -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @types/three`. Vitest con `environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']` (importa `@testing-library/jest-dom/vitest`). Script `"test": "vitest run"`.
- [ ] **Step 2: Test que falla**

```tsx
test('arranca en la pantalla START', () => {
  render(<App />)
  expect(screen.getByText(/press start/i)).toBeInTheDocument()
})
```

- [ ] **Step 3:** `App` mínimo que renderiza "Press START". Borrar el contenido de demo de la plantilla.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → sin errores.
- [ ] **Step 5:** Commit `chore: proyecto base Vite + React + R3F + Vitest`.

---

### Task 2: Contenido bilingüe, almacenamiento seguro e idioma

**Files:**
- Create: `src/storage.ts`, `src/content.ts`, `src/i18n.tsx`
- Test: `src/storage.test.ts`, `src/content.test.ts`, `src/i18n.test.tsx`

**Interfaces:**
- Produces:
  - `storage.get(key: string): string | null`, `storage.set(key: string, value: string): void` — nunca lanzan.
  - `type Lang = 'en' | 'es'`; `type Localized = Record<Lang, string>`
  - `type Save = { id: string; title: Localized; dates: string; summary: Localized; bullets: Localized[]; trophy?: Localized; tech: string[]; links?: { label: Localized; url: string }[]; icon: 'helix' | 'heart' | 'server' | 'chalk' | 'cup' }`
  - `type Card = { id: 'projects' | 'experience'; name: Localized; saves: Save[] }`
  - `content: { profile: { name: string; role: Localized; university: string; location: string; version: string; email: string; github: string; linkedin: string; cvUrl: '/cv.pdf' }; cards: Card[]; hardware: string[]; languages: { label: Localized; level: Localized; selectable: Lang | null }[]; ui: Record<string, Localized> }`
  - `LanguageProvider`, `useLang(): { lang: Lang; setLang(l: Lang): void; t(x: Localized): string }`

- [ ] **Step 1: Tests que fallan**

```ts
// storage.test.ts
test('no lanza si localStorage falla', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error() })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error() })
  expect(storage.get('x')).toBeNull()
  expect(() => storage.set('x', '1')).not.toThrow()
})
// content.test.ts
test('todo Localized tiene en y es no vacíos', () => {
  for (const l of collectLocalized(content)) { expect(l.en.trim()).not.toBe(''); expect(l.es.trim()).not.toBe('') }
})
test('no hay teléfonos en el contenido', () => {
  expect(JSON.stringify(content)).not.toMatch(/\+?56\s?9|\d{4}\s?\d{4}/)
})
test('cards: projects = [genomia, kine], experience = [sonda, teaching, starbucks]', () => { /* ids en ese orden */ })
// i18n.test.tsx
test('idioma inicial en; setLang(es) cambia y persiste en "lang"', ...)
test('si "lang" guardado es es, arranca en es', ...)
```

`collectLocalized` es un helper del test que recorre el objeto y junta todo valor con forma `{en, es}`.

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar. Contenido desde el CV y el spec: GenomIA (2025/08–2026/01, Vite+React+Django, Scrum, trophy "ANID IDeA I+D 2026 winner"), Kine Carrasco (freelance, React/Vite/Tailwind/Spline), Sonda S.A. (2025/01–2025/03, 15 servidores Python/Bash/PowerShell, Excel+SQL), Ayudantías UOH (Arquitectura de Computadores 27 alumnos MIPS 2025/08–12; Base de Datos 42 alumnos 2025/03–07), Starbucks Machalí (2023/10–presente, subtítulo "Hard mode: rush hour" / "Modo difícil: horas pico"). Profile: Fabián Ayala Castillo, UOH, Machalí, version "2026". GitHub/LinkedIn: URLs que dé Fabián (placeholder `TODO` marcado si no hay). `storage` con try/catch.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: contenido bilingüe e idioma del sistema`.

---

### Task 3: Máquina de estados de pantallas

**Files:**
- Create: `src/state.ts`
- Modify: `src/App.tsx` (usa `useReducer(reduce, initialState())`)
- Test: `src/state.test.ts`

**Interfaces:**
- Produces:
  - `type Screen = { name: 'start' } | { name: 'boot' } | { name: 'menu'; focus: 0 | 1 } | { name: 'browser'; card: 0 | 1; focus: number } | { name: 'save'; card: 0 | 1; saveId: string } | { name: 'settings'; focus: number }`
  - `type Action = { type: 'start' } | { type: 'bootDone' } | { type: 'move'; dir: 'up' | 'down' | 'left' | 'right' } | { type: 'select' } | { type: 'back' }`
  - `reduce(s: Screen, a: Action): Screen`; `initialState(): Screen` (siempre `start`)
  - `start` → `boot` si `bootSeen` ausente, si no → `menu`. `bootDone` → marca `bootSeen=1` y va a `menu`.

- [ ] **Step 1: Tests que fallan**

```ts
test('start sin bootSeen va a boot; con bootSeen va a menu', ...)
test('bootDone guarda bootSeen y va a menu focus 0', ...)
test('start repetido en boot no cambia de pantalla', () => {
  expect(reduce({ name: 'boot' }, { type: 'start' })).toEqual({ name: 'boot' })
})
test('bootDone fuera de boot se ignora', ...)
test('menu: select en focus 0 → browser card 0; focus 1 → settings', ...)
test('browser: left/right cambia de card, up/down mueve focus dentro del rango', ...)
test('browser select → save; back desde save → browser con el mismo focus; back desde browser → menu', ...)
```

- [ ] **Step 2:** FAIL. **Step 3:** Implementar (pura, salvo `storage` para `bootSeen`). La cantidad de saves por card se lee de `content`. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: navegación por estados`.

---

### Task 4: Sonido de arranque

**Files:**
- Create: `src/audio/bootSound.ts`
- Test: `src/audio/bootSound.test.ts`

**Interfaces:**
- Produces: `playBootSound(): void` (no hace nada si `muted=1` o no hay `AudioContext`; nunca lanza); `isMuted(): boolean`; `setMuted(m: boolean): void`.

- [ ] **Step 1: Tests que fallan**: sin `window.AudioContext` → `playBootSound()` no lanza; `setMuted(true)` persiste `muted=1` y `isMuted()` true; con `AudioContext` mock y muted → no crea osciladores.
- [ ] **Step 2:** FAIL. **Step 3:** Síntesis propia ~7 s: pad grave (2–3 osciladores `sawtooth`/`triangle` desafinados ~55–110 Hz → `BiquadFilter` lowpass que abre de 200 a ~1800 Hz), brillo metálico (seno ~1–2 kHz con ataque lento) entrando ~2 s, envolvente con `linearRampToValueAtTime`, cola larga con delay/feedback suave, fade a 0 a los ~7 s. Llamar `ctx.resume()`. **Step 4:** PASS + escucharlo en el navegador.
- [ ] **Step 5:** Commit `feat: sonido de arranque sintetizado`.

---

### Task 5: Escenario 3D, pantalla START e intro

**Files:**
- Create: `src/webgl.ts`, `src/screens/StartScreen.tsx`, `src/screens/BootIntro.tsx`, `src/scenes/Stage.tsx`, `src/scenes/BootScene.tsx`
- Modify: `src/App.tsx`
- Test: `src/screens/StartScreen.test.tsx`, `src/screens/BootIntro.test.tsx`, `src/App.test.tsx`

**Interfaces:**
- Consumes: `reduce`/`Screen` (Task 3), `playBootSound` (Task 4).
- Produces: `hasWebGL(): boolean`; `StartScreen({ onStart })` (clic, Enter, Espacio, toque); `BootIntro({ onDone, durationMs })` (cualquier tecla/clic → `onDone` una sola vez; `onDone` al cumplir `durationMs`); `Stage({ screen })` = `Canvas` persistente cargado con `React.lazy`, precargado (`import()`) al montar `StartScreen`.

- [ ] **Step 1: Tests que fallan**

```tsx
test('StartScreen: Enter llama onStart una vez aunque se repita', ...)
test('BootIntro: tecla llama onDone una sola vez', ...)
test('BootIntro: con timers falsos, onDone a durationMs', ...)
test('App sin WebGL: tras START va directo al menú y no monta Stage', () => {
  vi.mock('./webgl', () => ({ hasWebGL: () => false }))
  // click START → aparece texto del menú (content.ui.browser)
})
```

- [ ] **Step 2:** FAIL. **Step 3:** Implementar. `durationMs` 7000 (2500 con `prefers-reduced-motion`). START dispara `playBootSound()`. `Stage`: `Canvas dpr={[1,2]}`, `fog`, fondo degradado azul muy oscuro, partículas (`Points`, ~1500), `PerformanceMonitor` que baja partículas/dpr. `BootScene`: línea de tiempo GSAP propia — negro → partículas aparecen → torres/prismas translúcidos azulados emergen de la niebla a distintas alturas → cámara avanza lento → destello suave → fundido al ambiente del menú. Sin WebGL: `bootDone` inmediato y sin `Stage`.
- [ ] **Step 4:** PASS + revisión visual en `npm run dev` (Fabián la mira en su navegador).
- [ ] **Step 5:** Commit `feat: pantalla START e intro de arranque`.

---

### Task 6: Menú principal

**Files:**
- Create: `src/screens/MainMenu.tsx`
- Modify: `src/App.tsx` (teclado global → acciones `move/select/back`), `src/scenes/Stage.tsx` (dos objetos 3D del menú que se iluminan según `focus`)
- Test: `src/screens/MainMenu.test.tsx`

**Interfaces:**
- Consumes: `Screen`, `Action`, `useLang`, `content`.
- Produces: `MainMenu({ focus, dispatch })`; HUD con `content.profile.name` y `t(role)`; botón de silencio.

- [ ] **Step 1: Tests que fallan**: muestra nombre y rol; flechas mueven el foco (`aria-current`); Enter en "Browser" lleva al explorador; clic en "System Settings" lleva a configuración; textos en `es` tras `setLang('es')`.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar; opciones como `<button>` reales. **Step 4:** PASS + visual.
- [ ] **Step 5:** Commit `feat: menú principal`.

---

### Task 7: Explorador de memory cards y detalle de partida

**Files:**
- Create: `src/screens/Browser.tsx`, `src/screens/SaveDetail.tsx`, `src/scenes/SaveIcon.tsx`
- Modify: `src/scenes/Stage.tsx` (grilla de íconos de la card activa; el enfocado se acerca y gira más rápido)
- Test: `src/screens/Browser.test.tsx`, `src/screens/SaveDetail.test.tsx`

**Interfaces:**
- Consumes: `content.cards`, `Screen` (`browser`/`save`), `useLang`.
- Produces: `Browser({ card, focus, dispatch })`, `SaveDetail({ save, onBack })`, `SaveIcon({ kind: Save['icon'], focused: boolean })` (geometría procedural: `helix` doble hélice, `heart` corazón/pulso, `server` rack de cubos, `chalk` pizarra, `cup` taza; materiales emisivos azul/blanco).

- [ ] **Step 1: Tests que fallan**: card 0 lista GenomIA y Kine Carrasco con título y fechas; flecha derecha muestra card 1 (Sonda, Ayudantías, Starbucks); Enter abre `SaveDetail` con bullets, tech y trofeo de GenomIA; Esc vuelve al explorador con el mismo foco.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar; `SaveIcon` gira con `useFrame` (sin giro con reduced motion). **Step 4:** PASS + visual.
- [ ] **Step 5:** Commit `feat: explorador de memory cards`.

---

### Task 8: Configuración del sistema y contacto

**Files:**
- Create: `src/screens/Settings.tsx`
- Add: `public/cv.pdf` (versión sin teléfono que entrega Fabián — **bloquea el deploy, no la tarea**)
- Test: `src/screens/Settings.test.tsx`

**Interfaces:**
- Consumes: `content.profile`, `content.hardware`, `content.languages`, `useLang`.
- Produces: `Settings({ focus, dispatch })` con secciones *System Language*, *Hardware*, *System Information*, *Contact*.

- [ ] **Step 1: Tests que fallan**: elegir Español cambia todo el texto visible a `es`; Português visible pero `disabled`; enlaces mailto/GitHub/LinkedIn y descarga `/cv.pdf` (`download`); ningún `tel:` en el DOM.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS + visual.
- [ ] **Step 5:** Commit `feat: configuración del sistema y contacto`.

---

### Task 9: Easter eggs

**Files:**
- Create: `src/easter/useKeySequence.ts`, `src/easter/MipsConsole.tsx`
- Modify: `src/App.tsx` (monta los easter eggs), `src/screens/Settings.tsx` (taza escondida en *System Information*)
- Test: `src/easter/useKeySequence.test.ts`, `src/easter/MipsConsole.test.tsx`

**Interfaces:**
- Produces: `useKeySequence(seq: string[], onMatch: () => void): void` (tolera teclas erróneas reiniciando; ignora si el foco está en un input); `MipsConsole({ onClose })`.

- [ ] **Step 1: Tests que fallan**: escribir `m i p s` dispara una vez; `m i x m i p s` también dispara; dentro de un `<input>` no dispara; en la consola `li $t0, 42` y luego `print $t0` muestra `42`; `exit` o Esc cierra; clic en la taza muestra el mensaje bilingüe del café.
- [ ] **Step 2:** FAIL. **Step 3:** Consola de juguete con `li`, `add`, `print`, `help`, `exit` sobre registros `$t0–$t9`. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: easter eggs`.

---

### Task 10: Rendimiento, accesibilidad y deploy

**Files:**
- Modify: `vite.config.ts` (`build.rollupOptions.output.manualChunks` separa `three`/R3F/drei), `index.html` (title, meta description, `lang="en"`), `src/App.tsx` (`document.documentElement.lang` sigue al idioma)
- Test: `src/App.test.tsx`

- [ ] **Step 1: Test que falla**: tras `setLang('es')`, `document.documentElement.lang === 'es'`.
- [ ] **Step 2:** FAIL → implementar → PASS.
- [ ] **Step 3:** `npm run build`; verificar en la salida que el chunk inicial (sin three) pese < 120 KB gzip y que three esté en un chunk aparte.
- [ ] **Step 4:** Revisión en navegador: 60 fps en notebook (Performance de DevTools), celular en modo responsive, reduced motion activado, navegación completa solo con teclado.
- [ ] **Step 5:** Commit `perf: chunks separados y lang del documento`.
- [ ] **Step 6:** Deploy a Vercel **solo cuando Fabián lo pida** y con `public/cv.pdf` sin teléfono: `vercel` (preview) y luego `vercel --prod`.
