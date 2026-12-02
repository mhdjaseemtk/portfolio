// ─────────────────────────────────────────────────────────────
//  EDIT ME — all text on the site comes from this file.
// ─────────────────────────────────────────────────────────────

import portraitPhoto from './me.webp';

export const content = {
  name: 'Jaseem',
  fullName: 'Jaseem T K',
  role: 'Full Stack Developer',
  location: 'Kerala, India',
  timezone: 'Asia/Kolkata', // for the clock in the footer
  email: 'mhdjaseemtk@gmail.com',
  phone: '+91 8075004663', // set to '' to hide

  // ── Landing (first screen) ──
  // Serif headline: the second line is set in italics
  heroTitle: ['Clean code,', 'for products people love.'],
  heroText:
    "I'm Jaseem, a full stack developer in Kerala, India. I design, build and ship fast, reliable web apps with React, Next.js, Node and MongoDB.",
  // Your photo for the centre of the landing: src/me.webp (a black-and-white cut-out with a
  // transparent background). Swap the file, or set a URL, or '' for the grey placeholder.
  portrait: portraitPhoto,
  // Small glass cards that circle around the portrait
  orbit: [
    { title: 'React', text: 'Interfaces that feel instant' },
    { title: 'Next.js', text: 'Fast, SEO-ready pages' },
    { title: 'Node', text: 'APIs that scale' },
    { title: 'MongoDB', text: 'Data, well modelled' },
    { title: 'Healix', text: 'Healthcare SaaS', art: ['#3d4bff', '#c4d0ff'] },
    { title: 'Genpix', text: 'AI image generation', art: ['#8a5bff', '#ecdfff'] },
    { title: 'Deploy', text: 'From commit to live' },
  ],
  // Floating notes on the left and right of the landing
  heroNotes: [
    { title: 'From idea to launch.', text: 'Design, build and deploy, end to end.' },
    { title: 'Open for new projects.', text: 'Remote, working with teams worldwide.' },
  ],
  heroBadge: 'Full stack developer • Kerala, India • ',
  heroCorner: ['Less noise.', 'More shipping.'],

  // ── The dark section near the end ──
  deviceCopy: [
    "Every project starts with the people who will use it. I turn rough ideas into fast, reliable web apps, with interfaces that feel effortless and code that stays easy to grow.",
    "From the first sketch to launch day I cover the whole stack: React and Next.js up front, Node and MongoDB behind it, and the small details that make a product feel finished.",
  ],
  ctaName: ['Jaseem', 'T K'],
  ctaMeta: ['India', 'Kerala_remote worldwide', 'Open for projects_2026'],
  ctaSlot: ['New projects', 'Web apps & SaaS', 'From Dec 2026'],
  worldTitle: ['Have an idea?', "Let's build it", 'and ship it fast'],
  // small captions that appear while you fly through the tunnel
  worldSteps: ['Plan the product', 'Build the stack', 'Ship and scale'],
  togetherKicker: 'Got an idea worth building?',
  together: ["Let's work", 'together!'],
  // ── Footer ──
  footTitle: ['Have a project', 'in mind?'],

  // Words in the big moving band (not shown at the moment)
  stack: ['React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'TypeScript', 'Tailwind CSS', 'REST APIs', 'Vercel'],

  // Big statement after the featured work
  statement: ['Where clean code', 'becomes products', 'people remember'],

  // Big two-line headline of the second section (second line sits flush left, first is indented)
  headline: ['Build, scale', 'and deliver'],
  intro:
    'I build robust, scalable full-stack applications that solve complex problems and deliver exceptional user experiences, from database design to deployment.',

  // Text over the wide panel
  reelLabel: ['See', 'work'],

  // Optional: an image or .mp4 URL to show inside the bending panel instead of the generated flow
  panelMedia: '',

  socials: [
    { label: 'GitHub', url: 'https://github.com/mhdjaseemtk' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/jaseemtk/' },
    { label: 'Instagram', url: 'https://www.instagram.com/mhdjaseemtk/' },
    { label: 'Dribbble', url: 'https://dribbble.com/mhdjaseemtk' },
    { label: 'X', url: 'https://x.com/mhdjaseemtk' },
  ],

  stats: [
    { value: '1+', label: 'Years of experience' },
    { value: '6+', label: 'Successful projects' },
    { value: '2+', label: 'Total clients' },
    { value: '+72%', label: 'Client revenue' },
  ],

  workBlurb: 'A selection of full-stack products I have designed, built and shipped end to end.',

  // `image` is the screenshot on the card (from your old site). If it can't load,
  // the card falls back to generated art made from `colors`.
  projects: [
    { title: 'Healix', tags: ['Healthcare', 'SaaS', 'Full stack'], image: 'https://jaseem.work/Work2.png', colors: ['#3d4bff', '#c4d0ff'], url: '#' },
    { title: 'DGdoctor', tags: ['Psychology', 'Consultation', 'Full stack'], image: 'https://jaseem.work/images/psydraft.png', colors: ['#2a9d7a', '#d6f5e9'], url: '#' },
    { title: 'Apple Store', tags: ['E-commerce', 'Payments', 'Full stack'], image: 'https://jaseem.work/apple.png', colors: ['#e0684a', '#ffe2d4'], url: '#' },
    { title: 'Genpix', tags: ['AI', 'Image generation', 'Full stack'], image: 'https://jaseem.work/genpix.png', colors: ['#8a5bff', '#ecdfff'], url: '#' },
  ],

  services: [
    { title: 'Frontend development', text: 'Responsive, performant and accessible interfaces with React and Next.js.' },
    { title: 'Backend architecture', text: 'Robust APIs, well-modelled databases and secure server-side operations.' },
    { title: 'Full stack solutions', text: 'End-to-end web applications, from database design to deployment.' },
    { title: 'System optimisation', text: 'Faster, more scalable applications with code that stays maintainable.' },
  ],
};
