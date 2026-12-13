/**
 * Case studies (Lil Big Things 187:19830 / mobile 468:38823, PixelWhisk 187:25750 / mobile 468:43224).
 * Copy is verbatim from the file. Visual panels are 848 wide on desktop: a #1c1c1c panel with the diagram inset 32px.
 */
export type CaseVisual = {
  src: string
  alt: string
  /** Title shown in the image-zoom top bar */
  title: string
  /** Inner padding [top, sides, bottom] in 848-wide panel px, when the file differs from 32 all round */
  pad?: [number, number, number]
  /** Figma crop of a larger image inside a fixed frame (chapter 06 of Lil Big Things) */
  crop?: { aspect: string; width: string; left: string; top: string }
}

export type Chapter = {
  id: string
  title: string
  subtitle: string
  body: string[]
  visual?: CaseVisual
}

export type CaseStudy = {
  slug: 'lil-big-things' | 'pixelwhisk'
  title: string
  summary: string
  metaDescription: string
  role: string
  collaborators: string
  contribution: string[]
  /** video: a YouTube id, embedded in place of the image (the image stays as the share/fallback still) */
  hero: { src: string; alt: string; video?: string }
  chapters: Chapter[]
  credits: { body: string; link: { label: string; href: string } }
  next: { slug: CaseStudy['slug']; title: string; image: string; alt: string }
}

const LBT = 'case-studies/lil-big-things'
const PW = 'case-studies/pixelwhisk'

export const CASE_STUDIES: Record<CaseStudy['slug'], CaseStudy> = {
  'lil-big-things': {
    slug: 'lil-big-things',
    title: 'Lil Big Things',
    summary: 'Making work progress clear for teams and customers.',
    metaDescription:
      'Case study: how Krishnakumar K took the Lil Big Things work tracker from a Notion requirements document to a live product used by the internal team and its clients.',
    role: 'Product / UI UX Designer',
    collaborators: 'CEO & Developers',
    contribution: ['Requirements Analysis', 'Use Case', 'User Flows', 'Wireframing', 'UI Design', 'Design System', 'Developer Handoff', 'Post Launch Support'],
    hero: { src: `${LBT}/hero`, alt: 'The Lil Big Things requests board on a laptop' },
    chapters: [
      {
        id: 'starting-with-the-requirements',
        title: 'Starting with the requirements',
        subtitle: 'Turning a Notion document into a product plan',
        body: [
          'The project started with a Notion document containing the product requirements and expected functionality. Since there was no existing product or interface to build upon, my first task was to understand what the team wanted to create and how the different requirements connected.',
          'I went through the requirements, prepared my own notes, and presented my understanding back to the team to ensure I had a clear foundation before starting the design.',
        ],
        visual: {
          src: `${LBT}/ch01-requirements-mind-map`,
          alt: 'Requirements mind map branching from “Make work progress unmistakably clear to customers”',
          title: 'Requirements mind map',
        },
      },
      {
        id: 'defining-how-the-product-works',
        title: 'Defining how the product works',
        subtitle: 'Mapping requirements into user actions',
        body: [
          'Once I had a clearer understanding of the product, I created a use case diagram based on the requirements.',
          'The goal was to translate the feature list into a clearer picture of how the internal team and clients would interact with the product. This helped me move from thinking about individual requirements to understanding the actions and workflows the product needed to support.',
        ],
        visual: { src: `${LBT}/ch02-use-case-diagram`, alt: 'Use case diagram for the internal team and clients', title: 'Use case diagram' },
      },
      {
        id: 'the-challenge',
        title: 'The challenge',
        subtitle: 'Designing a connected experience, not just individual screens',
        body: [
          'The product needed to bring requests, progress, blockers, and backlogs into one place for both the internal team and clients.',
          'One of my main challenges was turning a broad set of requirements into an experience where different parts of the product felt connected. Instead of approaching every feature as a separate screen, I needed to consider how users would move between different areas and understand the overall state of their work.',
        ],
      },
      {
        id: 'exploring-the-experience',
        title: 'Exploring the experience',
        subtitle: 'From ideas to structured workflows',
        body: [
          'I began exploring the product through early sketches and wireframes, focusing first on structure and workflow rather than visual details.',
          'This stage helped me test different layouts, organize information, and work through how the various parts of the product could connect. The wireframes went through multiple iterations as the requirements and product structure became clearer.',
        ],
        visual: { src: `${LBT}/ch04-wireframes-grid`, alt: 'Six greyscale dashboard wireframes', title: 'Wireframes' },
      },
      {
        id: 'bringing-the-product-together',
        title: 'Bringing the product together',
        subtitle: 'Designing the complete product experience',
        body: [
          'After defining the structure through wireframes, I designed the final interface across the product.',
          'As the sole designer on the project, I worked across all major screens and workflows, taking the product from the initial requirements through to high-fidelity designs ready for development.',
          'My focus was on creating a clear visual hierarchy and consistent experience while ensuring that the different areas of the product worked together as one connected system.',
        ],
        visual: { src: `${LBT}/ch05-final-ui-screens`, alt: 'Ten final interface screens', title: 'Final UI screens' },
      },
      {
        id: 'creating-consistency',
        title: 'Creating consistency as the product grew',
        subtitle: 'Building reusable components and patterns',
        body: [
          'As more screens and features were added, maintaining consistency became increasingly important.',
          'I created reusable UI components and visual patterns that could be applied across the product, helping maintain a more consistent experience while designing new screens and features.',
          'This included recurring elements such as buttons, inputs, cards, status indicators, navigation patterns, and typography.',
        ],
        visual: {
          src: `${LBT}/design-system-components`,
          alt: 'Component sheet: buttons, inputs, cards, status indicators and typography',
          title: 'Components',
          crop: { aspect: '784 / 527', width: '116.33%', left: '-4.97%', top: '-8.18%' },
        },
      },
      {
        id: 'supporting-development',
        title: 'Supporting development',
        subtitle: 'Staying involved beyond the final designs',
        body: [
          'My contribution continued into the development stage. I worked directly with the development team to clarify design decisions and help resolve implementation issues related to spacing, alignment, and other UI details.',
          'This allowed me to see how the designs translated into the final product and support the team when additional clarification was needed.',
        ],
      },
      {
        id: 'outcome',
        title: 'Outcome',
        subtitle: 'From requirements to a working product',
        body: [
          'What started as a Notion document containing a list of requirements was transformed into a live product now used by the Lil Big Things internal team and its clients. The product provides a central place to manage requests, track progress, identify blockers, and monitor backlogs.',
        ],
      },
    ],
    credits: {
      body: 'This project was designed and developed as part of internal work at Lil Big Things. All product context, requirements, and collaboration were provided by the Lil Big Things team.',
      link: { label: 'lilbigthings.com', href: 'https://www.lilbigthings.com/' },
    },
    next: { slug: 'pixelwhisk', title: 'PixelWhisk', image: `${LBT}/next-pixelwhisk`, alt: 'PixelWhisk on a laptop' },
  },

  pixelwhisk: {
    slug: 'pixelwhisk',
    title: 'PixelWhisk',
    summary: 'A clearer way to manage website development from request to delivery.',
    metaDescription:
      'Case study: how Krishnakumar K designed PixelWhisk, a platform where clients, the internal team and developers follow a website build from Figma file to delivery.',
    role: 'Product / UI UX Designer',
    collaborators: 'CEO & Developers',
    contribution: ['Requirements Analysis', 'Use Case', 'User Flows', 'Low-fi Wireframing', 'Hi-fi Wireframing', 'UI Design', 'Design System'],
    hero: { src: `${PW}/hero-pixelwhisk-video-still`, alt: 'PixelWhisk service video: Figma to Webflow development', video: 'HqvARXk1TcU' },
    chapters: [
      {
        id: 'project-context',
        title: 'Project context',
        subtitle: 'Turning a website development service into a product experience',
        body: [
          'PixelWhisk was created around a simple idea: give clients a dedicated place to manage their website development requests from start to finish.',
          'The process involved multiple stages. Clients submit their Figma designs, the internal team reviews the request and provides an estimate, developers work on the project, and the completed website is delivered back to the client.',
          'The product needed to bring these stages together while supporting three groups of users: clients, the internal team, and developers.',
        ],
      },
      {
        id: 'the-challenge',
        title: 'The challenge',
        subtitle: 'Keeping clients informed without constant follow-ups',
        body: [
          'A key challenge was making the development process more transparent for clients.',
          'Without a dedicated platform, clients would need to contact the team to understand what was happening with their request. PixelWhisk was designed to give them visibility throughout the process—from submitting a request to receiving an estimate, following development progress, and accessing the final delivery.',
          'At the same time, the internal team and developers needed a structured way to manage requests, provide estimates, and update the progress of ongoing work.',
        ],
      },
      {
        id: 'mapping-the-product',
        title: 'Mapping the product',
        subtitle: 'Defining how different users interact with the platform',
        body: [
          'Based on the requirements and initial discussions, I created a use case diagram to map the key actions across the product.',
          'This helped me understand what clients, the internal team, and developers needed to do within the platform and how their actions connected around a development request.',
          'Creating this structure before designing screens gave me a clearer foundation for exploring the product experience.',
        ],
        visual: {
          src: `${PW}/ch03-use-case-diagram-panel@2x`,
          alt: 'Use case diagram: customer, internal team and external developer actions',
          title: 'Use case diagram',
        },
      },
      {
        id: 'exploring-the-flow',
        title: 'Exploring the flow',
        subtitle: 'Working through the experience before focusing on the interface',
        body: [
          'One of the early challenges was understanding how users would move through the product and how the different stages of a request should connect.',
          'To explore this, I created low-fidelity wireframes in FigJam. This allowed me to focus on the structure and flow of the experience without getting distracted by visual details.',
          'The low-fi exploration helped clarify the user journey and establish how the product should work before moving into more detailed screens.',
        ],
        visual: {
          src: `${PW}/ch04-lowfi-wireframes-flows@2x`,
          alt: 'Low-fidelity wireframes for the client flow and the internal team flow',
          title: 'Low-fi wireframes',
          pad: [47, 32, 46],
        },
      },
      {
        id: 'refining-the-experience',
        title: 'Refining the experience',
        subtitle: 'Giving structure to the product before finalizing the UI',
        body: [
          'Once the overall workflow became clearer, I translated the initial concepts into more detailed high-fidelity wireframes.',
          'At this stage, I focused on organizing information, defining screen structures, and making the different stages of a request easier to understand.',
          'This helped establish a stronger foundation for the final interface while ensuring that the different parts of the product remained connected.',
        ],
        visual: {
          src: `${PW}/ch05-hifi-wireframes-flows@2x`,
          alt: 'High-fidelity wireframes for the client flow and the internal team flow',
          title: 'Hi-fi wireframes',
          pad: [29, 32, 28],
        },
      },
      {
        id: 'the-final-product',
        title: 'The final product',
        subtitle: 'Bringing the complete request journey into one experience',
        body: [
          'The final design brings together the key stages of the PixelWhisk workflow—from submitting a Figma design for development to estimation, development progress, and final delivery.',
          'I designed the complete product experience across the different user needs, ensuring that clients, the internal team, and developers could interact with the same workflow based on their role.',
          'The focus was on making each request easier to follow while keeping progress and updates visible throughout its lifecycle.',
        ],
        visual: { src: `${PW}/ch06-final-ui-flows@2x`, alt: 'Final interface screens for the client flow and the internal team flow', title: 'Final UI' },
      },
      {
        id: 'building-a-consistent-ui-foundation',
        title: 'Building a consistent UI foundation',
        subtitle: 'Creating reusable components for a growing product',
        body: [
          'As the product expanded across multiple user roles and workflows, maintaining consistency across the interface became increasingly important.',
          'I created a component library with reusable UI patterns and elements that could be used across different parts of PixelWhisk. This helped maintain consistency while designing the product and made recurring interface patterns easier to reuse.',
        ],
        visual: {
          src: `${PW}/ch07-component-library@2x`,
          alt: 'Component library: buttons, status chips, stepper, toasts and request cards',
          title: 'Component library',
        },
      },
      {
        id: 'ready-for-development',
        title: 'Ready for development',
        subtitle: 'From an early idea to a development-ready product',
        body: [
          'PixelWhisk is currently ready for development.',
          'I took the project from an initial verbal brief through requirements analysis, use case mapping, workflow exploration, low-fi wireframes, high-fi wireframes, and final UI design.',
        ],
      },
    ],
    credits: {
      body: 'PixelWhisk is a product owned by Lil Big Things. This project was designed as part of my work at Lil Big Things, where I worked as the sole designer, taking the product from initial requirements to a complete, development-ready experience.',
      link: { label: 'pixelwhisk.com', href: 'https://pixelwhisk.com/' },
    },
    next: { slug: 'lil-big-things', title: 'Lil Big Things', image: `${PW}/next-lil-big-things`, alt: 'Lil Big Things on a laptop' },
  },
}

export const isCaseSlug = (s: string | undefined): s is CaseStudy['slug'] => s === 'lil-big-things' || s === 'pixelwhisk'
