export const EMAIL = 'cthompson2@bowdoin.edu'
export const GITHUB = 'https://github.com/calvint18'
export const LINKEDIN = 'https://www.linkedin.com/in/calvin-thompson-904b88249/'

export const RESUME = '/thompsonCalvinResume.pdf'

export type Project = {
  slug: string
  title: string
  when: string
  summary: string
  image?: { src: string; alt: string; width: number; height: number }
  built: string
  links: { label: string; href: string }[]
  sections: { heading: string; text: string }[]
}

export const PROJECTS: Project[] = [
  {
    slug: 'orderbook',
    title: 'Order book',
    when: '2026.',
    summary: 'A matching engine in C++20, checked against two full days of real Nasdaq trading.',
    image: { src: '/project/orderbook.webp', alt: 'The live demo: buy and sell orders queued at each price beside a price chart', width: 1800, height: 1125 },
    built: 'C++20, SystemVerilog, WebAssembly, Python',
    links: [
      { label: 'Open the live demo', href: '/orderbook/' },
      { label: 'Read the code', href: 'https://github.com/calvint18/orderbook' },
    ],
    sections: [
      { heading: 'What it does', text: 'It matches buyers and sellers by price, then by who came first. It handles limit, market, stop, iceberg and other order types, runs opening and closing auctions, and keeps every acknowledged order through a crash.' },
      { heading: 'How I know it is right', text: 'I rebuilt 10,213,914 incoming orders from two Nasdaq data files, December 30, 2019 and December 9, 2025, and sent them through the engine. Every one filled exactly as it had at Nasdaq. The feed hides some things, such as most orders’ real limits, so random tests against a simple model cover those rules.' },
      { heading: 'How fast it is', text: 'From a market data message to a finished order takes 270 to 370 nanoseconds (median) in software, on a shared cloud machine. I also designed it as a chip in SystemVerilog, which takes 16 clock cycles, or 102 nanoseconds. The chip has passed a full trading day in simulation. It has not run on a real board yet.' },
      { heading: 'Does it make money?', text: 'I built a model that predicts what a trade will be worth a second later, wrote down the rules, and ran it once on 12 days it had never seen. It lost $1,566, which is zero as far as the test can tell. Always quoting lost $161,556 on the same days. The model avoids losses, mostly by trading less, but I have not shown a profit.' },
    ],
  },
  {
    slug: 'marketplace',
    title: 'Peer-to-peer marketplace',
    when: 'November to December 2026. Course project for Distributed Systems, in a team of three.',
    summary: 'Buyers download a file in pieces from every seller at once, and a bank pays each seller for each piece.',
    built: 'Python, gRPC, AWS',
    links: [],
    sections: [
      { heading: 'What it does', text: 'It works like BitTorrent with payment. A buyer pulls chunks in parallel from everyone who has the file, and signed receipts tell the bank whom to pay. We ran it on 64 AWS machines in 32 cities.' },
      { heading: 'Faster downloads', text: 'Buyers ask for the next chunk whenever a seller is free, and near the end they ask several sellers for the last ones. Over 2,729 matched downloads, that took 36% less time than handing out chunks in turn. Every download finished, even with 4 of 8 sellers crashed, frozen, slow or sending bad data.' },
      { heading: 'A bank that survives a crash', text: 'The bank copies its log to a spare, which takes over in 0.9 seconds without losing a confirmed sale. A test that froze the main bank showed that both could act at once. We fixed that, and the test now guards against it.' },
    ],
  },
  {
    slug: 'trade-management',
    title: 'Trade Management',
    when: 'Since April 2026.',
    summary: 'Scheduling, routing and invoicing software for Filters Faster, the HVAC company I co-founded.',
    built: 'TypeScript, Next.js, PostgreSQL, Stripe, Twilio',
    links: [],
    sections: [
      { heading: 'What it does', text: 'An office plans recurring routes and one-off jobs on the same board. Technicians check in, take photos and signatures and finish the job from their phone. The customer gets a text on the way and an invoice afterwards.' },
      { heading: 'How it is built', text: 'Every job is stored as a list of events, so its whole history can be replayed. Each business’s data is kept apart by the database itself. Tests cover both simultaneous edits and attempts to read another company’s data.' },
      { heading: 'Planning the day’s route', text: 'The route optimizer builds a quick first route, then keeps improving it while respecting arrival windows. On days with 12 stops, the quick route is typically 6.9% longer than the best possible one. The optimizer brings that to 0.3%, in under 0.1 milliseconds. I checked it against exact solutions.' },
      { heading: 'Where it stands', text: 'The features above are built from end to end. I am still working on it, and the code is private.' },
    ],
  },
  {
    slug: 'price-center',
    title: 'Price Center',
    when: 'Summer 2025.',
    summary: 'The pricing tool I built for Cavicchio Greenhouses, used to set prices on 22,000 items.',
    image: { src: '/project/price-center.webp', alt: 'Price Center: a table of items with costs, margins and suggested prices', width: 1800, height: 829 },
    built: 'React, TypeScript, C#, .NET, SQL Server',
    links: [{ label: 'Watch the walkthrough', href: 'https://youtu.be/aSEACBSi920' }],
    sections: [
      { heading: 'What it does', text: 'Staff open a pricing session, filter to the items they care about, and change prices in bulk in a grid that behaves like a spreadsheet. Every change is recorded. Ten managers use it to set the prices that 450 employees quote to customers. Before, they used spreadsheets and typed prices into the database by hand.' },
      { heading: 'What I fixed', text: 'The server took 9.0 seconds to answer, because it worked out the price history of every item on each request. I moved that into a job that runs each night and saves the result. It now takes 0.4 seconds.' },
    ],
  },
  {
    slug: 'gail-thompson-foundation',
    title: 'Gail Thompson Foundation',
    when: 'July 2025 to May 2026.',
    summary: 'A nonprofit I founded for Alzheimer’s research and care, and the donation site behind it.',
    image: { src: '/project/foundation.webp', alt: 'The foundation’s donation page', width: 1800, height: 1038 },
    built: 'React, C#, .NET, PostgreSQL, Stripe',
    links: [],
    sections: [
      { heading: 'Why', text: 'My grandmother had Alzheimer’s disease. I set up the nonprofit in Massachusetts with Bowdoin Baseball, to split donations between The Jackson Laboratory and respite care.' },
      { heading: 'What I built', text: 'The whole site: a Stripe checkout, live progress toward the goal, and separate test and production systems so that no real card was ever used for testing.' },
      { heading: 'Where it stands', text: 'The foundation closed in May 2026.' },
    ],
  },
]

export const JOBS = [
  { when: 'From August 2027', role: 'Software developer, full-time', place: 'IBM', text: 'Returning after my internship.' },
  { when: 'Summer 2026', role: 'Software developer intern, Guardium Data Protection', place: 'IBM', text: 'Built a dashboard that shows the health of Guardium’s long-term store of audit data in one place, planned for release in Q4 2026. Also built the check that flags files lost between export and ingestion.' },
  { when: 'Summer 2025', role: 'Software developer intern', place: 'Cavicchio Greenhouses', text: 'Built Price Center, the company’s pricing tool, and cut its response time from 9.0 to 0.4 seconds.' },
  { when: '2025 to 2026', role: 'Learning assistant, data structures', place: 'Bowdoin College', text: 'Helped students in labs and office hours.' },
]

export const SMALLER = [
  { title: 'Unix shell', built: 'C', text: 'Runs jobs in the foreground and background, and handles signals the way a real shell does.' },
  { title: 'Cache simulator', built: 'C', text: 'Replays memory traces through a CPU cache and counts hits, misses and evictions.' },
  { title: 'Lexicon', built: 'Java', text: 'A trie of 127,000 words that finds prefixes, matches patterns and suggests spellings.' },
]

export const SKILLS = [
  ['Languages', 'Java, Python, TypeScript, C, C#, SQL, R'],
  ['Web and data', 'React, Next.js, .NET, PostgreSQL, Trino, gRPC'],
  ['Systems and tools', 'Linux, Podman, Git, GitHub Actions, Azure, AWS'],
  ['Courses', 'Distributed systems, operating systems, machine learning, advanced linear algebra, statistics, differential equations'],
]
