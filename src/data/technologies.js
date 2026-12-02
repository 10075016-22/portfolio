/**
 * Catálogo único de tecnologías. Habilidades, experiencia y proyectos
 * referencian estas claves para mostrar nombre, ícono y color.
 *
 * - icon: ID de Iconify (https://icon-sets.iconify.design/), p. ej. mdi:* o simple-icons:*
 * - image: alternativa al ícono, ruta dentro de /public
 * - color: color de marca en hex
 */
export const technologies = {
  javascript: { name: 'JavaScript', icon: 'mdi:language-javascript', color: '#F0DB4F' },
  typescript: { name: 'TypeScript', icon: 'mdi:language-typescript', color: '#3178C6' },
  html: { name: 'HTML 5', icon: 'mdi:language-html5', color: '#E34F26' },
  vue: { name: 'Vue.js', icon: 'mdi:vuejs', color: '#42B883' },
  pinia: { name: 'Pinia', icon: 'mdi:fruit-pineapple', color: '#FFD43B' },
  angular: { name: 'Angular', icon: 'mdi:angular', color: '#DD0031' },
  react: { name: 'React', icon: 'mdi:react', color: '#61DAFB' },
  nextjs: { name: 'Next.js', icon: 'simple-icons:nextdotjs', color: '#64748B' },
  tailwind: { name: 'Tailwind', icon: 'mdi:tailwind', color: '#38BDF8' },
  nx: { name: 'Nx', icon: 'simple-icons:nx', color: '#143055' },
  stencil: { name: 'StencilJS', icon: 'simple-icons:stencil', color: '#4C48FF' },
  reactNative: { name: 'React Native', icon: 'mdi:react', color: '#61DAFB' },
  swift: { name: 'Swift', icon: 'mdi:language-swift', color: '#F05138' },
  electron: { name: 'Electron', icon: 'simple-icons:electron', color: '#47848F' },
  vitest: { name: 'Vitest', icon: 'simple-icons:vitest', color: '#6E9F18' },
  jest: { name: 'Jest', icon: 'simple-icons:jest', color: '#C21325' },
  php: { name: 'PHP', icon: 'mdi:language-php', color: '#777BB3' },
  laravel: { name: 'Laravel', icon: 'mdi:laravel', color: '#F05340' },
  node: { name: 'Node.js', icon: 'mdi:nodejs', color: '#339933' },
  java: { name: 'Java', icon: 'mdi:language-java', color: '#5381A1' },
  python: { name: 'Python', icon: 'mdi:language-python', color: '#3776AB' },
  fastapi: { name: 'FastAPI', icon: 'simple-icons:fastapi', color: '#009688' },
  spring: { name: 'Spring Boot', icon: 'simple-icons:springboot', color: '#6DB33F' },
  redis: { name: 'Redis', icon: 'simple-icons:redis', color: '#DC382D' },
  mysql: { name: 'MySQL', image: '/icons/skill/mysql.svg', color: '#00758F' },
  postgresql: { name: 'PostgreSQL', icon: 'simple-icons:postgresql', color: '#4169E1' },
  mongodb: { name: 'MongoDB', image: '/icons/skill/mongodb.svg', color: '#47A248' },
  docker: { name: 'Docker', icon: 'mdi:docker', color: '#2496ED' },
  aws: { name: 'AWS', image: '/icons/skill/aws.svg', color: '#FF9900' },
  webrtc: { name: 'WebRTC', image: '/icons/skill/webrtc.svg', color: '#64748B' },
  ai: { name: 'AI', icon: 'mdi:creation', color: '#A78BFA' },
  wompi: { name: 'Wompi', icon: 'mdi:credit-card-outline', color: '#2C8C54' },
}

/** @param {string} key */
export function getTech(key) {
  const tech = technologies[key]
  if (!tech && import.meta.env.DEV) {
    console.warn(`[technologies] Clave desconocida: "${key}"`)
  }
  return tech ?? { name: key, color: '#64748B' }
}
