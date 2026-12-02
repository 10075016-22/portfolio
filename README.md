# Portfolio — Santiago López Lázaro

Portfolio personal de una sola página, con una escena espacial 3D de fondo, animaciones ligadas al scroll, soporte de idiomas (ES/EN) y tema claro/oscuro.

## Stack

- [Vue 3](https://vuejs.org/) + [Vue Router](https://router.vuejs.org/) + [vue-i18n](https://vue-i18n.intlify.dev/)
- [Vite](https://vitejs.dev/) y [Tailwind CSS 4](https://tailwindcss.com/)
- [GSAP](https://gsap.com/) (ScrollTrigger, SplitText, Flip) y [Lenis](https://lenis.darkroom.engineering/) para animaciones y scroll suave
- [Three.js](https://threejs.org/) para la escena 3D
- [Iconify](https://iconify.design/) para íconos

## Desarrollo

```sh
npm install
npm run dev       # servidor de desarrollo
npm run build     # build de producción en dist/
npm run preview   # previsualizar el build
npm run lint      # ESLint
```

## Estructura

```
src/
  data/            # contenido: perfil, experiencia, proyectos, habilidades, tecnologías
  locales/         # textos en es.json / en.json
  components/
    sections/      # Hero, About, Skills, Projects, Experience, Contact
    layout/        # navegación y footer
    ui/            # SectionHeading, TechChip
    effects/       # fondo con la escena 3D
  motion/          # configuración de GSAP, scroll suave y helper useGsap
  directives/      # v-magnetic y v-tilt
  utils/three/     # escena espacial: astronauta, nave, planeta y shaders
  composables/     # tema claro/oscuro con transición
public/            # imágenes (WebP), íconos y CV en PDF (cv/cv-es.pdf, cv/cv-en.pdf)
```

## Editar el contenido

Todo el contenido vive en `src/data/` y `src/locales/`; no hace falta tocar componentes.

- **Nuevo trabajo:** agrégalo en `src/data/experience.js` y sus textos en `experience.items.<id>` de ambos idiomas.
- **Nuevo proyecto:** agrégalo en `src/data/projects.js`, su imagen en `public/projects/` y sus textos en `projects.items.<id>`.
- **Nueva tecnología:** agrégala al catálogo `src/data/technologies.js` y úsala por su clave.

## Accesibilidad y rendimiento

- Con `prefers-reduced-motion` se desactivan las animaciones, el scroll suave y la escena queda estática.
- Three.js se carga en un chunk aparte, después del contenido.
