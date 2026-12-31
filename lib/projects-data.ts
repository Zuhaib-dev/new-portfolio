export interface Project {
  slug: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
  demoUrl?: string;
  githubUrl?: string;
  npmUrl?: string;
  weeklyDownloads?: string;
  label?: string;
  content: string;
  quickstart?: {
    intro: string;
    dependencies: string[];
    steps: Array<{ title: string; description: string; code: string; language: string }>;
  };
}

export const projects: Project[] = [
  // ── First two shown on homepage ──────────────────────────────────────────────
  {
    slug: "flourish-ui",
    title: "Flourish UI",
    description:
      "65 editable React components, from animated text to interactive WebGL experiments.",
    image: "/projects/flourish-ui.webp",
    tags: ["React", "Next.js", "Tailwind CSS", "Framer Motion", "WebGL", "UI Components"],
    demoUrl: "https://flourish-ui.vercel.app",
    githubUrl: "https://github.com/Zuhaib-dev/Flourish-UI",
    quickstart: {
      intro: "Install a component directly into your app, then own and customize the source code.",
      dependencies: ["framer-motion", "lucide-react"],
      steps: [
        {
          title: "Initialize shadcn/ui",
          description: "Run once in a Next.js or React project that uses shadcn/ui.",
          language: "shell",
          code: "pnpm dlx shadcn@latest init",
        },
        {
          title: "Add Botanical Pixel Dispersion",
          description: "The registry copies editable source into components/flourish/.",
          language: "shell",
          code: "pnpm dlx shadcn@latest add https://flourish-ui.vercel.app/r/botanical-pixel-dispersion.json",
        },
        {
          title: "Install its dependencies",
          description: "Add the animation and icon packages used by this registry component.",
          language: "shell",
          code: "pnpm add framer-motion lucide-react",
        },
        {
          title: "Render the component",
          description: "Import the generated component into any page or section.",
          language: "tsx",
          code: 'import { BotanicalPixelDispersion } from "@/components/flourish/botanical-pixel-dispersion";\n\nexport default function Page() {\n  return <BotanicalPixelDispersion />;\n}',
        },
      ],
    },
    content: `
<h2>How far should a ticket tilt?</h2>
<p>In the <a href="/playground">playground</a>, move the pointer from the middle of the Dal Lake ticket to a corner. Then move it off the ticket. I spent as much time thinking about how the ticket settles back onto the page as I did about the tilt.</p>
<p>I adapted this example from the Admit One ticket in Flourish UI. The artwork and the booking details are specific to Kashmir. The part I wanted someone else to be able to reuse was the response to their hand.</p>
<h2>Two springs and a flat surface</h2>
<p>I measure the pointer against the outer wrapper, which stays flat while the ticket rotates inside it. If I measured the rotating card itself, the bounds would move under the pointer. Each axis gets its own spring. The default tilt is 12 degrees, with stiffness set to 230 and damping to 21.</p>
<p>Try lowering the damping to 8 and replaying the motion. Watch the edge of the ticket as it comes to rest. You can send someone the link with those settings intact. On a touch screen, dragging across the ticket still scrolls the page. The ticket also respects reduced motion.</p>
<h2>What you get when you install it</h2>
<p>I chose to distribute editable source through a shadcn registry. That lets you change the markup or replace the animation entirely. The tradeoff is that you’ll need to review upstream fixes and merge the ones you want.</p>
<p>You can copy the ticket directly from the playground. The quickstart below walks through a second example, Botanical Pixel Dispersion, using the registry.</p>
    `.trim(),
  },
  {
    slug: "traceora",
    title: "Traceora",
    description:
      "Follow a browser interaction through an API request and database query in one local timeline.",
    image: "/projects/traceora.webp",
    tags: ["TypeScript", "React", "Next.js", "Vite", "OpenTelemetry", "Playwright", "Express.js"],
    demoUrl: "https://traceora-web.vercel.app/",
    githubUrl: "https://github.com/zuhaib-dev/traceora",
    npmUrl: "https://www.npmjs.com/package/@traceora/core",
    weeklyDownloads: "4K+ developers / week",
    quickstart: {
      intro: "Add Traceora to a React + Vite app and open its floating timeline while you work.",
      dependencies: ["@traceora/core", "@traceora/react", "@traceora/vite-plugin"],
      steps: [
        {
          title: "Install the React + Vite packages",
          description: "The core event engine, React bindings, and Vite instrumentation plugin.",
          language: "shell",
          code: "npm install @traceora/core @traceora/react @traceora/vite-plugin",
        },
        {
          title: "Enable component instrumentation",
          description: "Place Traceora before the React plugin so it can transform supported components.",
          language: "tsx",
          code: 'import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nimport { traceoraPlugin } from "@traceora/vite-plugin";\n\nexport default defineConfig({\n  plugins: [traceoraPlugin(), react()],\n});',
        },
        {
          title: "Wrap the app and mount DevTools",
          description: "The provider, error boundary, and floating timeline capture local development activity.",
          language: "tsx",
          code: 'import {\n  TraceoraProvider,\n  TraceoraErrorBoundary,\n  TraceoraDevtools,\n} from "@traceora/react";\n\n<TraceoraProvider>\n  <TraceoraErrorBoundary>\n    <App />\n    <TraceoraDevtools />\n  </TraceoraErrorBoundary>\n</TraceoraProvider>',
        },
      ],
    },
    content: `
<h2>Why did the booking fail?</h2>
<p>Try booking the sunset shikara in <a href="/lab">the Lab</a>. You’ll get a 409. The part I care about is one row above the response in the timeline. SQLite ran the update and changed zero rows.</p>
<p>That’s the question I built Traceora to answer. When a button leaves me staring at an error, I want to know which request it sent and what the server did with it. Matching timestamps across a browser tab and a terminal gets messy as soon as two requests overlap.</p>
<h2>Following one click</h2>
<p>I start a trace in the click handler and call <code>trace.fetch()</code> on that handle. The route receives the trace ID and returns it with the query duration and the number of rows changed. The Lab checks the ID before adding that database event to the timeline.</p>
<p>The query only subtracts a seat when <code>seats &gt; 0</code>. Sunset starts empty. Choose <strong>Try sunrise</strong> and the same query changes one row. The server returns 201 and the ticket updates. Each request gets its own in-memory database so the next visitor can run the same experiment.</p>
<h2>What goes in a bug report?</h2>
<p>Choose <strong>Export JSON</strong> after either attempt. You’ll find five events with one trace ID, from the click through the update on screen. The network duration includes the time spent waiting for the server, so adding the query duration to it would count that time twice.</p>
<p>In a development app, Traceora keeps the latest 1,000 events locally by default and leaves out request bodies and headers unless you opt in. You can reopen a sanitized report offline or attach one to a failed Playwright test. Review the report before sharing it, especially if you’ve added custom data.</p>
<h2>Using the timeline in another app</h2>
<p>The React and Vite packages below add the browser timeline. From DevTools you can mock a request or jump from an error to its source. The Next.js, Express and Node packages cover server instrumentation. If your team already uses OpenTelemetry, the bridge can export spans or bring them into the local timeline.</p>
<p>I wrote more about the design in <a href="/blogs/why-i-built-traceora">Why I Built Traceora</a>.</p>
    `.trim(),
  },
  {
    slug: "healos",
    title: "HealOS",
    description:
      "A hospital dashboard for appointments, patient records, staff schedules and billing.",
    image: "/projects/healos.webp",
    tags: ["Next.js 15", "React 19", "Tailwind", "Framer Motion", "Zustand", "React Query", "Node.js", "Express.js", "MongoDB", "Socket.io"],
    demoUrl: "https://healos-theta.vercel.app/",
    githubUrl: "https://github.com/zuhaib-dev/HealOS",
    label: "In development",
    content: `
<h2>When an appointment moves</h2>
<p>Moving a visit to Friday sounds simple until you look at the other screens involved. Is the staff member working that day? Which appointment belongs on the patient record? I’m building HealOS around the work a receptionist has to do while someone is waiting at the desk.</p>
<h2>Who owns the schedule?</h2>
<p>I split the Next.js dashboard state by who can change it. Zustand holds choices local to the interface. React Query caches the records the Express API reads from MongoDB. That gives me a place to refresh a schedule without losing what someone has selected on screen.</p>
<h2>Two desks, one appointment</h2>
<p>Socket.io carries updates between sessions. The test I care about as development continues is what happens when one desk goes offline, another edits the booking and the first reconnects. That first screen needs to catch up even if it missed the original event.</p>
<p>The same dashboard brings staff schedules and patient records together with Razorpay billing. Access depends on the signed-in staff member’s role.</p>
    `.trim(),
  },
  {
    slug: "rydexx",
    title: "Rydexx",
    description:
      "A rental marketplace for bikes, cars and trucks with date checks to prevent double bookings.",
    image: "/projects/rydexx.webp",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Auth.js", "NextAuth", "Framer Motion", "Axios", "ZegoCloud", "MongoDB", "Cloudinary"],
    demoUrl: "https://rydexx.netlify.app/",
    githubUrl: "https://github.com/zuhaib-dev/rydex",
    content: `
<h2>Is the car free for the whole weekend?</h2>
<p>Imagine a car booked for Saturday. A renter asking for Friday through Sunday can pick two dates that look free and still run into a conflict. I built the availability check around the full rental period.</p>
<h2>Checking for overlap</h2>
<p>Rydexx checks the requested range against bookings for that vehicle in MongoDB. Looking for overlap catches the Saturday booking even when it falls entirely inside the proposed rental. The same check applies to a bike, car or truck.</p>
<h2>Where the calendar stops helping</h2>
<p>The Next.js listing shows the owner’s photos from Cloudinary. Auth.js identifies the person making the request. The tricky case is two signed-in renters looking at the same open dates. Both calendars can be accurate when they load, which is why I also check availability during booking.</p>
    `.trim(),
  },
  {
    slug: "resumind",
    title: "Resumind",
    description:
      "Draft a résumé for a specific role, edit the wording in a live preview and export an A4 PDF.",
    image: "/projects/resumind.webp",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "React"],
    demoUrl: "https://resumind-ebon.vercel.app/",
    githubUrl: "https://github.com/Zuhaib-dev/Resumind",
    content: `
<h2>One project, two job applications</h2>
<p>For a frontend role I’d lead with what I built on screen. For a backend role I might lead with the query behind it. I wanted to reuse the same project notes without spending another evening adjusting a document layout.</p>
<h2>Keeping the draft editable</h2>
<p>Resumind sends the experience, skills and target role to GPT-3.5 for a first draft. The React editor puts the wording beside a live preview. That makes it easy to cut a vague sentence or replace a suggested number with one you can actually back up.</p>
<h2>The last line on the page</h2>
<p>A single extra line can push a heading onto a second page. I use the rendered preview as the source for the A4 PDF so you can see where a shorter bullet would help before you export.</p>
    `.trim(),
  },
  {
    slug: "roomify",
    title: "Roomify",
    description:
      "Turn a 2D floor plan into a concept render with Claude and Gemini, then share it in a community feed.",
    image: "/projects/roomify.webp",
    tags: ["React", "Vite", "TypeScript", "Tailwind CSS", "Puter", "Claude", "Gemini"],
    demoUrl: "https://airoomify.netlify.app/",
    githubUrl: "https://github.com/Zuhaib-dev/Roomify",
    content: `
<h2>What would this room feel like?</h2>
<p>I can read the dimensions of a living room on a plan and still have trouble picturing the walk between the sofa and the door. I built Roomify to get a first impression of that space from a floor plan.</p>
<h2>From a plan to a render</h2>
<p>The React app takes a 2D plan and uses Claude and Gemini to interpret the layout and generate an interior view. I’d compare the doors and windows in the result with the original drawing first. An image can look convincing even when the model has moved a doorway.</p>
<h2>Saving a version worth discussing</h2>
<p>Puter’s key-value store keeps track of generations and the community feed. You can publish a render to show someone the look you have in mind. For exact dimensions, I’d still use the original plan.</p>
    `.trim(),
  },
  {
    slug: "carepulse",
    title: "CarePulse",
    description:
      "A dashboard prototype that shows how incoming patient readings trigger alerts alongside historical data.",
    image: "/projects/carepulse.webp",
    tags: ["React.js", "Nextjs", "Tailwind CSS", "Typescript", "Appwrite"],
    demoUrl: "https://hms-seven-green.vercel.app/",
    githubUrl: "https://github.com/Zuhaib-dev/HMS",
    content: `
<h2>What changed since I last looked?</h2>
<p>I built CarePulse to explore how a dashboard can show incoming readings while keeping the patient’s history within reach. An alert needs enough context for the person looking at it to understand which reading changed.</p>
<h2>From a database update to an alert</h2>
<p>Appwrite handles sign-in, role-based access and document storage. The Next.js interface subscribes to database updates. When a reading crosses a configured threshold, the dashboard surfaces the alert alongside the patient’s other information.</p>
<h2>What the demo can show</h2>
<p>The demo shows the path from a new reading to a visible alert. A separate question is what happens if updates stop arriving. Before using a system like this in practice, I’d want to test how clearly it distinguishes an old reading from a fresh one after a connection drops.</p>
    `.trim(),
  },
  // ── Extra projects shown on /projects page ───────────────────────────────
  {
    slug: "friend-circle",
    title: "Friend Circle",
    description:
      "A shared space for planning trips, organizing convoys and keeping a record of the people who went.",
    image: "/projects/friend-circle.webp",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "MongoDB", "NextAuth", "Zod", "Radix UI"],
    demoUrl: "https://friendcirclee.netlify.app/",
    githubUrl: "https://github.com/Zuhaib-dev/Friend-circle",
    content: `
<h2>Where’s the plan for Saturday?</h2>
<p>A group chat is great for deciding to go somewhere. It’s less useful the night before a drive, when you’re scrolling past a hundred replies to find the meeting point. I built Friend Circle to give the trip a page of its own.</p>
<h2>Before, during and after the trip</h2>
<p>A tour describes the outing. A convoy groups the people travelling together, and the gear list handles what they need to bring. After the trip, the crew can publish a dispatch and add memories. That separation lets a photograph stay attached to the outing without cluttering the plan for the next one.</p>
<h2>What belongs on the home screen?</h2>
<p>The active convoy gets its own Next.js route, <code>/api/convoys/active</code>. That means the screen someone checks on the road can ask for the current trip directly. The archive and the crew profiles can afford to tell a longer story.</p>
    `.trim(),
  },
  {
    slug: "kilamate",
    title: "Kilamate",
    description:
      "A weather dashboard that compares upcoming days using temperature, rain risk and air quality.",
    image: "/projects/kilamate.webp",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Recharts"],
    demoUrl: "https://kilamate.netlify.app/",
    githubUrl: "https://github.com/Zuhaib-dev/Kilamate",
    content: `
<h2>Which day would you pick for a walk?</h2>
<p>Two days can have the same average temperature and feel very different outside. A dry morning followed by a downpour is a good example. I wanted Kilamate to help me pick a day, then let me check the hours before leaving.</p>
<h2>Keep the rain spike</h2>
<p>The weekly comparison groups forecast entries by day. It keeps the average temperature, the highest chance of rain and, when available, the air quality reading. Taking the highest rain chance keeps a short storm visible even if the rest of the day looks clear.</p>
<h2>Show the reasoning</h2>
<p>The recommendation pairs a day with the conditions behind it. The hourly chart answers the follow-up question. If rain is the reason a day ranks lower, is it actually expected during the walk? That’s a decision I’d rather leave to the person looking at the forecast.</p>
    `.trim(),
  },
  {
    slug: "lenscapes",
    title: "Lenscapes",
    description:
      "A photography portfolio with independently browsable galleries, service details and a booking enquiry form.",
    image: "/projects/lenscapes.webp",
    tags: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "Framer Motion", "PWA"],
    demoUrl: "https://lenscapes.netlify.app/",
    githubUrl: "https://github.com/Zuhaib-dev/photography",
    content: `
<h2>Let people browse at their own pace</h2>
<p>When I’m looking through a photographer’s work, I often want to compare two shots from the same series. A single slideshow makes that awkward. Scroll away to see another series and it’s easy to lose the photograph you were considering.</p>
<h2>One set of controls per gallery</h2>
<p>Lenscapes builds a Swiper carousel for each group of photographs. Each pair of arrows gets a selector derived from the group ID. Moving through one gallery leaves the others on the frames you chose.</p>
<h2>From a photograph to an enquiry</h2>
<p>I kept pricing and service details on their own page so the galleries could stay focused on the images. The contact form posts to a Next.js route. A visitor can look through the work, check what a shoot involves and send an enquiry without opening a separate mail app.</p>
    `.trim(),
  },
  
  {
    slug: "dealdrop",
    title: "DealDrop",
    description:
      "Track a product’s price over time and get an email when the price drops.",
    image: "/projects/dealdrop.webp",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Firecrawl", "Resend", "Recharts"],
    demoUrl: "https://dealdropp.netlify.app/",
    githubUrl: "https://github.com/Zuhaib-dev/pricetracker",
    content: `
<h2>Is this actually a good deal?</h2>
<p>A crossed-out price tells you what a store wants you to compare against. I wanted to compare today’s price with what the same product cost when I first saved it. That’s the reason DealDrop keeps a history.</p>
<h2>Follow one product</h2>
<p>Start with a product URL. Firecrawl reads the product page, Supabase stores the tracked item and its price observations, and Recharts plots those observations over time. The URL ties the chart back to the listing so you can check the offer yourself.</p>
<h2>When an email earns its place</h2>
<p>Checking a chart every morning defeats the point of a tracker. DealDrop uses Resend for price-drop alerts. The email gets you back to the listing, while the chart gives you context. A drop after a one-day spike looks very different from the lowest price you’ve seen in a month.</p>
    `.trim(),
  },
  {
    slug: "repoviz",
    title: "Repoviz",
    description:
      "Turn a GitHub URL into a browsable file tree with a README preview and text or JSON exports.",
    image: "/projects/repoviz.webp",
    tags: ["React", "Vite", "JavaScript", "Tailwind CSS", "Axios", "Lenis"],
    demoUrl: "https://repoviz.netlify.app/",
    githubUrl: "https://github.com/Zuhaib-dev/Repoviz",
    content: `
<h2>What’s inside this repository?</h2>
<p>When I open an unfamiliar project, I usually read the README and then go looking for the files it mentions. Repoviz puts the two views together so I can follow along without repeatedly going back to the repository root.</p>
<h2>Turning paths into branches</h2>
<p>GitHub’s tree response contains paths like <code>src/components/FolderTree.jsx</code>. I sort the entries by path so directories come before their children. A lookup table maps each full path to a node. When the file arrives, the builder can find <code>src/components</code> and append the file there.</p>
<p>Using the whole path matters. Two folders can each contain <code>index.js</code> and both files still end up in the right place.</p>
<h2>Take the structure with you</h2>
<p>The same tree powers the expandable view, a plain-text outline you can paste into a README, and a JSON download for scripts. The export uses the underlying structure, so a collapsed folder still has its children.</p>
    `.trim(),
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
