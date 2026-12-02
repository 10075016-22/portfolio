/** Datos personales y enlaces de contacto. */
export const profile = {
  name: 'Santiago Lopez Lazaro',
  roleKey: 'cargos.desarrolladorSoftware',
  location: 'Medellín, Colombia',
  phone: '+57 300 275 0183',
  email: 'sell3.1998@hotmail.com',
  photo: '/images/me.webp',
  /** CV en PDF por idioma, en public/cv/ */
  cv: { es: '/cv/cv-es.pdf', en: '/cv/cv-en.pdf' },
  links: {
    linkedin: 'https://www.linkedin.com/in/santiago-lopez-06812410a/',
    github: 'https://github.com/10075016-22',
    gitlab: 'https://gitlab.com/sell3.thiago',
    whatsapp: 'https://wa.me/573002750183',
  },
}

/** Botones circulares del encabezado. `labelKey` es una clave de i18n. */
export const socialLinks = [
  { id: 'linkedin', labelKey: 'hover.linkedIn', icon: 'mdi:linkedin', color: '#0077B5', href: profile.links.linkedin },
  { id: 'whatsapp', labelKey: 'hover.hablemosWhatsapp', icon: 'mdi:whatsapp', color: '#128C7E', href: profile.links.whatsapp },
  { id: 'email', labelKey: 'hover.email', icon: 'mdi:email-outline', color: 'rgb(var(--v-theme-primary))', href: `mailto:${profile.email}` },
  { id: 'gitlab', labelKey: 'hover.gitlab', icon: 'mdi:gitlab', color: '#FC6D26', href: profile.links.gitlab },
  { id: 'github', labelKey: 'hover.github', icon: 'mdi:github', color: '#000000', href: profile.links.github },
  { id: 'cv', labelKey: 'hover.descargar', icon: 'mdi:file-pdf-box', color: '#F40F02', cv: true },
]

/** Tarjetas de la sección de contacto. Usa `value` o `valueKey` (i18n). */
export const contactMethods = [
  { id: 'email', title: 'Email', value: profile.email, icon: 'mdi:email', tone: 'primary', href: `mailto:${profile.email}` },
  { id: 'whatsapp', title: 'WhatsApp', value: profile.phone, icon: 'mdi:whatsapp', tone: 'success', href: profile.links.whatsapp },
  { id: 'linkedin', title: 'LinkedIn', valueKey: 'contact.mylinkedIn', icon: 'mdi:linkedin', tone: 'info', href: profile.links.linkedin },
  { id: 'github', title: 'GitHub', value: 'github.com/10075016-22', icon: 'mdi:github', tone: 'dark', href: profile.links.github },
]

/**
 * CV en el idioma activo (con respaldo en español).
 * @param {string} locale
 */
export function cvLink(locale) {
  return { href: profile.cv[locale] ?? profile.cv.es }
}
