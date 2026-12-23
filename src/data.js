// Dados que não mudam com o idioma. Os textos ficam em src/i18n/*.json.
// client: negócio que existe. false: projeto autoral, a menos que tenha selo próprio (selo: chave do texto).
// O site do Jefinho está no ar e leva o crédito do Gabriel no rodapé; se é cliente ou não, só ele confirma. Para mudar: client: true.
// cor: cor do cenário enquanto o projeto está em cena (texto branco com contraste de pelo menos 4,5:1).
// luz: cor da luz que o projeto joga no retrato. cel: telas de celular capturadas do site real.
export const PROJECTS = [
  { slug: 'hubclass', name: 'HubClass', client: true, stack: ['Vite', 'GSAP', 'JavaScript'], live: 'https://hubclasss.vercel.app/', repo: null, cor: '#1c2fb0', luz: '#6f8bff', cel: 2 },
  { slug: 'rosazul', name: 'Rosazul', client: true, stack: ['GSAP', 'Supabase', 'JavaScript'], live: 'https://siterosazul.vercel.app/', repo: null, cor: '#0f5b86', luz: '#5cc6ff', cel: 2 },
  { slug: 'pizzaria', name: 'Pizzaria Cinthya', client: true, stack: ['HTML', 'CSS', 'JavaScript'], live: 'https://pizzaria-cinthya.vercel.app/', repo: null, cor: '#a63a0f', luz: '#ff9a4d', cel: 3 },
  { slug: 'jefinho', name: 'Jefinho do Corte', client: true, stack: ['React', 'TypeScript', 'GSAP', 'Tailwind'], live: 'https://jefinhodocorte.com/', repo: null, cor: '#6c480a', luz: '#dc9f34', cel: 3 },
  { slug: 'bmw', name: 'BMW M3', client: false, stack: ['GSAP', 'HTML', 'CSS', 'JavaScript'], live: 'https://gabrielnovaesdev.github.io/BMW-Landingpage/', repo: 'https://github.com/gabrielnovaesdev/BMW-Landingpage', cor: '#1d5240', luz: '#6fe0b0', cel: 2 },
  { slug: 'monolito', name: 'Monólito', client: false, stack: ['Three.js', 'GSAP', 'Blender'], live: 'https://monolito-three.vercel.app', repo: 'https://github.com/gabrielnovaesdev/monolito', cor: '#8a4f28', luz: '#ffbe85', cel: 2 },
  { slug: 'novaestore', name: 'NovaeStore', client: false, stack: ['React', 'TypeScript', 'Supabase', 'Tailwind'], live: 'https://novaestore.vercel.app/', repo: null, cor: '#4b2bb8', luz: '#b39bff', cel: 0 },
  { slug: 'orbita', name: 'Órbita', client: false, stack: ['GSAP', 'HTML', 'CSS', 'JavaScript'], live: 'https://orbita-eta-three.vercel.app/', repo: 'https://github.com/gabrielnovaesdev/Iphone', cor: '#3d4654', luz: '#c9d6ea', cel: 2 },
  { slug: 'nebula', name: 'Nébula', client: false, stack: ['Three.js', 'GSAP', 'HTML', 'CSS', 'JavaScript'], live: 'https://nebulaproject-nu.vercel.app', repo: 'https://github.com/gabrielnovaesdev/Nebula', cor: '#6e2f4e', luz: '#ff9fce', cel: 2 },
];
export const CLIENTS = PROJECTS.filter((p) => p.client), OWN = PROJECTS.filter((p) => !p.client);
export const HERO = ['bmw', 'monolito', 'nebula', 'jefinho'];         // telas que ficam atrás do retrato no topo
export const CASA = { cor: '#b3241a', luz: '#ff8a78' };              // a cor do Gabriel: abre e fecha o site

export const TOOLS = [
  [['react', 'React'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['tailwindcss', 'Tailwind'], ['html5', 'HTML'], ['css3', 'CSS']],
  [['greensock', 'GSAP'], ['threedotjs', 'Three.js'], ['blender', 'Blender']],
  [['supabase', 'Supabase'], ['expo', 'Expo'], ['vercel', 'Vercel']],
];
export const SERVICES = [
  { id: 'site', seen: 'rosazul' }, { id: 'move', seen: 'bmw' }, { id: '3d', seen: 'monolito' },
  { id: 'shop', seen: 'novaestore' }, { id: 'app', seen: null, tom: 'orbita' }, { id: 'ai', seen: null, tom: 'nebula' },
];

export const CONTACT = {
  // Chave pública do Web3Forms: as mensagens chegam no e-mail cadastrado nela.
  key: '8cb06e2a-4368-4c33-b000-097a60227387',
  endpoint: 'https://api.web3forms.com/submit',
  whatsapp: '5521966588725',
  instagram: 'https://instagram.com/gb__novaes',
  github: 'https://github.com/gabrielnovaesdev',
};
