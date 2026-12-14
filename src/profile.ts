type Portrait = { src: string; srcSet: string; sizes: string; width: number; height: number }

const portrait = (name: string, sizes: string, height = 1320): Portrait => ({
  src: `./images/profile/${name}-880.webp`,
  srcSet: [480, 640, 880].map((width) => `./images/profile/${name}-${width}.webp ${width}w`).join(', '),
  sizes,
  width: 880,
  height,
})

export const aiIllustration = {
  src: './images/journey/ai.webp',
  srcSet: './images/services/ai-640.webp 640w, ./images/services/ai-800.webp 800w, ./images/journey/ai.webp 1152w',
  original: './images/services/ai-original.png',
  width: 1152,
  height: 649,
} as const

export const profile = {
  fullName: 'Alexsander Gianasi',
  brandName: 'Alex Gianasi',
  links: {
    github: 'https://github.com/AlexsanderGianasi',
    linkedin: 'https://www.linkedin.com/in/alexsandergianasi/',
    instagram: 'https://www.instagram.com/alexziin_/',
    whatsapp: 'https://wa.me/5511949355910',
    email: 'alexsandergianase@gmail.com',
    resume: './assets/downloads/Alexsander_Gianasi_Curriculo.pdf',
  },
  images: {
    hero: portrait('hero-transparent', '(max-width: 56.99rem) min(86vw, 521px), min(44vw, 544px)', 656),
    about: portrait('about-transparent', '(max-width: 56.99rem) min(93vw, 464px), min(40vw, 464px)', 657),
  } satisfies Record<'hero' | 'about', Portrait>,
} as const
