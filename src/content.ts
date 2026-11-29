export type Lang = 'en' | 'es'
export type Localized = Record<Lang, string>

export type Save = {
  id: string
  title: Localized
  dates: string
  summary: Localized
  bullets: Localized[]
  trophy?: Localized
  tech: string[]
  links?: { label: Localized; url: string }[]
  icon: 'helix' | 'heart' | 'server' | 'chalk' | 'cup' | 'tee' | 'tangerine'
  /** Three CSS colours for the save's background gradient. */
}

/** `secret` cards stay off the memory-card list; only the arrow code on the main menu opens them. */
export type Card = { id: 'projects' | 'experience' | 'ddnet'; slot: string; name: Localized; saves: Save[]; secret?: boolean }

const L = (en: string, es: string): Localized => ({ en, es })

const cards: Card[] = [
  {
    id: 'projects',
    slot: 'Memory Card 1',
    name: L('Projects', 'Proyectos'),
    saves: [
      {
        id: 'genomia',
        title: L('GenomIA', 'GenomIA'),
        dates: '2025/08 – 2026/01',
        summary: L(
          'Full-stack genomics web platform for end users and administrators.',
          'Plataforma web full-stack de genómica para usuarios finales y administradores.',
        ),
        bullets: [
          L(
            'Built and deployed the platform with Vite + React on the frontend and Django on the backend.',
            'Desarrollé y desplegué la plataforma con Vite + React en el frontend y Django en el backend.',
          ),
          L(
            'Real-time data management and processing features for administrators.',
            'Funciones de gestión y procesamiento de datos en tiempo real para administradores.',
          ),
          L(
            'Worked in Scrum: sprints, dailies and retrospectives with the project stakeholders.',
            'Trabajo con Scrum: sprints, dailies y retrospectivas con los stakeholders del proyecto.',
          ),
        ],
        trophy: L('Trophy unlocked: ANID IDeA I+D 2026 winner', 'Trofeo desbloqueado: Ganador ANID IDeA I+D 2026'),
        tech: ['React', 'Vite', 'Django', 'Python', 'TypeScript'],
        icon: 'helix',
      },
      {
        id: 'kine',
        title: L('Kine Carrasco', 'Kine Carrasco'),
        dates: '2026',
        summary: L(
          'Freelance landing page for a physiotherapist in Rancagua.',
          'Landing page freelance para un kinesiólogo en Rancagua.',
        ),
        bullets: [
          L('Designed and built the site end to end for a real client.', 'Diseñé y construí el sitio de principio a fin para un cliente real.'),
          L('Interactive 3D hero made with Spline.', 'Hero 3D interactivo hecho con Spline.'),
        ],
        tech: ['React', 'Vite', 'Tailwind CSS', 'Spline'],
        icon: 'heart',
      },
      {
        id: 'mandarine',
        title: L('Mandarine', 'Mandarine'),
        dates: '2026/10',
        summary: L(
          'Windows app: drag a file, tap Shift, Ctrl or Alt, and pick from a wheel. Offline. I use it every day.',
          'App para Windows: arrastras un archivo, tocas Shift, Ctrl o Alt y eliges en una rueda. Sin internet. La uso a diario.',
        ),
        bullets: [
          L(
            'Shift converts, Ctrl opens tools (compress, crop, rotate, remove background, OCR) and Alt shares, copies or moves.',
            'Shift convierte, Ctrl abre herramientas (comprimir, recortar, rotar, quitar fondo, OCR) y Alt comparte, copia o mueve.',
          ),
          L(
            'Works with images, audio, video, PDFs and Office files; results land next to the original, never over it.',
            'Funciona con imágenes, audio, video, PDFs y archivos de Office; el resultado queda junto al original, nunca encima.',
          ),
          L(
            'Ships as one zip with .NET and every converter inside: nothing else to install.',
            'Se entrega en un solo zip con .NET y todos los conversores adentro: no hay que instalar nada más.',
          ),
        ],
        tech: ['C#', '.NET', 'WPF', 'FFmpeg', 'PowerShell'],
        links: [
          { label: L('Source on GitHub', 'Código en GitHub'), url: 'https://github.com/1iFabi/Mandarine' },
          { label: L('Download (Releases)', 'Descargar (Releases)'), url: 'https://github.com/1iFabi/Mandarine/releases' },
        ],
        icon: 'tangerine',
      },
    ],
  },
  {
    id: 'experience',
    slot: 'Memory Card 2',
    name: L('Experience', 'Experiencia'),
    saves: [
      {
        id: 'sonda',
        title: L('Sonda S.A. · Intern', 'Sonda S.A. · Práctica'),
        dates: '2025/01 – 2025/03',
        summary: L(
          'Level complete: 15 servers diagnosed automatically.',
          'Nivel completado: 15 servidores diagnosticados automáticamente.',
        ),
        bullets: [
          L(
            'Automated the evaluation and diagnosis of 15 servers with Python, Bash and PowerShell scripts.',
            'Automaticé la evaluación y diagnóstico de 15 servidores con scripts en Python, Bash y PowerShell.',
          ),
          L(
            'Built an Excel tool connected to a new database with SQL to validate and save records in one click.',
            'Construí una herramienta en Excel conectada a una base de datos nueva con SQL para validar y guardar registros con un clic.',
          ),
          L('Corporate environment following a waterfall methodology.', 'Entorno corporativo con metodología en cascada.'),
        ],
        tech: ['Python', 'Bash', 'PowerShell', 'SQL', 'Excel'],
        icon: 'server',
      },
      {
        id: 'teaching',
        title: L("Teaching Assistant · Universidad de O'Higgins", "Ayudante de cátedra · Universidad de O'Higgins"),
        dates: '2025/03 – 2025/12',
        summary: L('69 students across two courses.', '69 alumnos en dos cursos.'),
        bullets: [
          L(
            'Computer Architecture (2025/08 – 2025/12): taught 27 students CPUs, digital circuits, memory hierarchy and MIPS assembly.',
            'Arquitectura de Computadores (2025/08 – 2025/12): clases a 27 alumnos sobre CPUs, circuitos digitales, jerarquía de memoria y assembly MIPS.',
          ),
          L(
            'Databases (2025/03 – 2025/07): taught 42 students ER modeling, normalization and complex SQL queries.',
            'Base de Datos (2025/03 – 2025/07): clases a 42 alumnos sobre modelo ER, normalización y consultas SQL complejas.',
          ),
        ],
        tech: ['MIPS', 'SQL'],
        icon: 'chalk',
      },
      {
        id: 'starbucks',
        title: L('Starbucks Machalí · Barista', 'Starbucks Machalí · Barista'),
        dates: '2023/10 – now',
        summary: L('Hard mode: rush hour.', 'Modo difícil: horas pico.'),
        bullets: [
          L(
            'Fast-paced workflows under constant pressure, keeping the store standards during peak hours.',
            'Flujos de trabajo rápidos bajo presión constante, manteniendo los estándares del local en horas pico.',
          ),
          L(
            'Teamwork and assertive communication to coordinate daily tasks.',
            'Trabajo en equipo y comunicación asertiva para coordinar las tareas diarias.',
          ),
        ],
        tech: [],
        icon: 'cup',
      },
    ],
  },
  {
    id: 'ddnet',
    slot: 'Memory Card 3',
    name: L('Favorite game', 'Juego favorito'),
    secret: true,
    saves: [
      {
        id: 'ddnet',
        title: L('DDNet', 'DDNet'),
        dates: 'DDraceNetwork',
        summary: L(
          'My favorite game: a cooperative platformer where a team of Tees hooks, jumps and freezes its way through hard maps.',
          'Mi juego favorito: un plataformas cooperativo donde un equipo de Tees se engancha, salta y se congela para pasar mapas difíciles.',
        ),
        bullets: [],
        tech: [],
        links: [{ label: L('My player profile', 'Mi perfil de jugador'), url: 'https://ddnet.org/players/Elsa-32-Cowea/' }],
        icon: 'tee',
      },
    ],
  },
]

/** The cards on the memory-card list (the secret one is reached only through the arrow code). */
export const VISIBLE_CARDS = cards.filter((c) => !c.secret)
/** Index of the secret DDNet card in content.cards. */
export const SECRET_CARD = cards.findIndex((c) => c.secret)

export const content = {
  profile: {
    name: 'Fabián Ayala Castillo',
    role: L(
      'Computer Engineering student · Full-stack developer',
      'Estudiante de Ing. Civil en Computación · Desarrollador full-stack',
    ),
    tagline: L('Full Stack Developer', 'Desarrollador Full Stack'),
    /** The "Resumen Profesional" of the CV (public/cv.pdf). */
    summary: L(
      'I am a final-year Computer Engineering student interested in software development, system optimization and data analysis. I stand out for my adaptability, communication and teamwork, strengthened through university teaching and collaborative projects. I am looking for a professional role where I can bring responsibility, keep learning in real environments and help build efficient technology solutions.',
      'Estudiante de último año de Ingeniería Civil en Computación con interés en el desarrollo de software, la optimización de sistemas y el análisis de datos. Me destaco por mi capacidad de adaptación, comunicación y trabajo en equipo, cualidades fortalecidas a través de la docencia universitaria y la colaboración en proyectos. Busco un trabajo profesional donde pueda aportar responsabilidad, seguir aprendiendo en entornos reales y colaborar en la creación de soluciones tecnológicas eficientes.',
    ),
    university: "Universidad de O'Higgins",
    location: 'Machalí, Chile',
    version: '2026',
    email: 'fabiayala2010@hotmail.com',
    github: 'https://github.com/1iFabi',
    linkedin: 'https://www.linkedin.com/in/fabian-ayala-c/',
    cvUrl: '/cv.pdf' as const,
  },
  cards,
  hardware: [
    { icon: 'lang', group: L('Programming languages', 'Lenguajes de programación'), items: ['Python', 'TypeScript', 'JavaScript', 'PHP'] },
    { icon: 'front', group: L('Frontend', 'Frontend'), items: ['React', 'Vue.js', 'Tailwind CSS', 'Vite'] },
    { icon: 'back', group: L('Backend & APIs', 'Backend y APIs'), items: ['Django REST', 'FastAPI', 'Laravel', 'REST & WebSockets'] },
    { icon: 'data', group: L('Data', 'Datos'), items: ['PostgreSQL', 'MySQL', 'SQLite'] },
    { icon: 'tools', group: L('DevOps & tooling', 'DevOps y herramientas'), items: ['Docker', 'Git', 'Slurm'] },
  ] as { icon: 'lang' | 'front' | 'back' | 'data' | 'tools'; group: Localized; items: string[] }[],
  languages: [
    { label: L('English', 'Inglés'), level: L('Advanced (C1)', 'Avanzado (C1)'), selectable: 'en' },
    { label: L('Spanish', 'Español'), level: L('Native', 'Nativo'), selectable: 'es' },
    { label: L('Portuguese', 'Portugués'), level: L('Basic', 'Básico'), selectable: null },
  ] as { label: Localized; level: Localized; selectable: Lang | null }[],
  versionRows: [
    { label: L('Portfolio', 'Portafolio'), value: '2026' },
    { label: L('Interface', 'Interfaz'), value: 'React 19' },
    { label: L('Renderer', 'Renderizado'), value: 'three.js r187' },
    { label: L('Build', 'Compilación'), value: 'Vite 8' },
    { label: L('Audio', 'Audio'), value: 'Web Audio API' },
  ],
  ui: {
    pressStart: L('Press START', 'Presiona START'),
    browser: L('Browser', 'Explorador'),
    settings: L('System Configuration', 'Configuración del sistema'),
    versionInfo: L('Version Information', 'Información de versión'),
    nowLoading: L('Now loading...', 'Cargando...'),
    details: L('Details', 'Detalles'),
    sound: L('Sound', 'Sonido'),
    on: L('On', 'Activado'),
    off: L('Off', 'Desactivado'),
    about: L('About', 'Acerca de'),
    saves: L('saves', 'partidas'),
    portfolio: L('Portfolio', 'Portafolio'),
    email: L('Email', 'Correo'),
    name: L('Name', 'Nombre'),
    university: L('University', 'Universidad'),
    location: L('Location', 'Ubicación'),
    download: L('Download', 'Descargar'),
    cv: L('Résumé (PDF)', 'Currículum (PDF)'),
    open: L('Open', 'Abrir'),
    language: L('System Language', 'Idioma del sistema'),
    hardware: L('Skills', 'Habilidades'),
    info: L('System Information', 'Información del sistema'),
    contact: L('Contact', 'Contacto'),
    downloadCv: L('Download CV (PDF)', 'Descargar CV (PDF)'),
    back: L('Back', 'Volver'),
    enter: L('Enter', 'Entrar'),
    select: L('Select', 'Elegir'),
    prevCard: L('Previous memory card', 'Memory card anterior'),
    nextCard: L('Next memory card', 'Memory card siguiente'),
    mute: L('Mute sound', 'Silenciar sonido'),
    unmute: L('Enable sound', 'Activar sonido'),
    rsodLine1: L('Please insert a Portfolio', 'Por favor, inserte un disco'),
    rsodLine2: L('or Résumé format disc.', 'en formato Portafolio o Currículum.'),
    rsodHint: L('Press any key to restart', 'Presiona cualquier tecla para reiniciar'),
    skip: L('Press any key to skip', 'Presiona cualquier tecla para saltar'),
    version: L('Version', 'Versión'),
    owner: L('Owner', 'Usuario'),
    role: L('Role', 'Rol'),
    nextOption: L('Next option', 'Opción siguiente'),
    display: L('Display', 'Pantalla'),
    secrets: L('Secrets', 'Secretos'),
    summary: L('Professional summary', 'Resumen profesional'),
    devSteps: L('{n} clicks away from being a developer…', 'Estás a {n} clicks de ser desarrollador…'),
    devUnlocked: L('Developer mode unlocked', 'Modo desarrollador desbloqueado'),
    devTaunt: L(
      "You just spent 7 clicks of your mouse's lifespan on this. Worth it?",
      'Acabas de gastar 7 clicks de vida útil de tu mouse en esto. ¿Valió la pena?',
    ),
    prevOption: L('Previous option', 'Opción anterior'),
    school: L('University', 'Universidad'),
    place: L('Location', 'Ubicación'),
    coffee: L(
      'You found a hidden latte. +1 energy for the next sprint.',
      'Encontraste un latte escondido. +1 de energía para el próximo sprint.',
    ),
    unavailable: L('Not available', 'No disponible'),
  },
}
