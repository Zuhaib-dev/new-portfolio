const site = require('../assets/portfolio.json');
const pkg = require('../package.json');

const web = pkg.homepage;
const profile = {
  name: 'Zuhaib Rashid',
  handle: '@zuhaib-dev',
  role: 'Full Stack Developer and AI Engineer',
  location: 'Srinagar, Kashmir, India',
  availability: 'Open to freelance and full-time work',
  bio: "I'm a self-taught developer from Kashmir. I build interfaces and the tools I wish I had while making them.",
  website: web,
  email: 'zuhaibrashid01@gmail.com',
  github: 'https://github.com/zuhaib-dev',
  linkedin: 'https://www.linkedin.com/in/zuhaib-rashid-661345318/',
  twitter: 'https://x.com/xuhaib_x9',
  leetcode: 'https://leetcode.com/u/yN1fTR7Ffv/',
  instagram: 'https://www.instagram.com/zoh.aib__/',
  pinterest: 'https://in.pinterest.com/xuhaibx9/',
  repository: 'https://github.com/zuhaib-dev/new-portfolio',
};

const skills = {
  languages: site.skills.Languages,
  frontend: site.skills.Frontend,
  backend: [...site.skills['Backend & Databases'], 'PostgreSQL'],
  toolsAndAI: [...site.skills['Tools & Platforms'], 'OpenAI', 'LangChain', 'MCP'],
};
const resume = { page: web + '/resume', pdf: web + '/July_2026.pdf' };
const developers = {
  portal: web + '/developers',
  mcp: web + '/api/mcp',
  openapi: web + '/openapi.json',
  llms: web + '/llms.txt',
  guide: web + '/agents.md',
};
const projects = site.projects.map(p => ({ ...p, caseStudy: web + '/projects/' + p.slug }));
const blogs = site.blogs.map(b => ({ ...b, url: web + '/blogs/' + b.slug }));
const data = {
  profile, projects, blogs, skills, resume, developers,
  experience: site.experience, education: site.education, books: site.books,
  movies: site.movies, gear: site.gear,
  setup: { settings: site.setup, extensions: site.extensions },
  terminal: { settings: site.terminal, utilities: site.utilities },
};

const join = values => values.join(' · ');
const link = (label, url) => ({ label, url });
const email = link('Email', 'mailto:' + profile.email);
const website = link('Portfolio', web);
const github = link('GitHub', profile.github);
const source = link('Source', profile.repository);
const cv = link('Resume', resume.page);
const contact = [
  email, website, github, link('LinkedIn', profile.linkedin), link('X', profile.twitter),
  link('LeetCode', profile.leetcode), link('Instagram', profile.instagram),
  link('Pinterest', profile.pinterest), source,
];

function page(id, title, blocks, links = [], meta = '', summary = meta) {
  return { id, title, blocks, links, meta, summary };
}

function list(id, title, items) {
  return { id, title, items };
}

const about = page('about', 'About me', [
  ['', profile.bio],
  ['What I build', 'Flourish UI is where I experiment with motion and WebGL. Traceora helps me follow a click from the browser to the server and back.'],
  ['Off the keyboard', 'I trek in the mountains around Kashmir, play volleyball and keep a shelf of books on software and design.'],
  ['Based in', profile.location],
  ['Availability', profile.availability],
], [website, cv, email]);

const card = page('contact', 'Contact', [
  [profile.name, profile.role], ['Location', profile.location], ['Work', profile.availability],
], contact);

const overview = page('profile', profile.name + '  /  ' + profile.handle, [
  [profile.role, profile.bio], ['Location', profile.location], ['Work', profile.availability],
], [email, website, github, cv, source]);

const work = list('projects', 'Projects', projects.map(p => {
  const entry = page(p.slug, p.name, [
    ['', p.description], ['Built with', join(p.stack)],
  ], [
    ...(p.url ? [link('Live demo', p.url)] : []),
    ...(p.github ? [link('Code', p.github)] : []),
    ...(p.npm ? [link('npm', p.npm)] : []),
    link('Project page', p.caseStudy),
  ], '', join(p.stack.slice(0, 3)));
  if (p.quickstart) {
    entry.guide = page(p.slug + '-guide', p.name + ' quickstart', [
      ['', p.quickstart.intro],
      ...p.quickstart.steps.map((step, i) => [(i + 1) + '. ' + step.title, step.description, step.code]),
    ], [link('Project page', p.caseStudy)]);
  }
  return entry;
}));

const writing = list('blogs', 'Writing', blogs.map(b => page(b.slug, b.title, [
  ['', b.description], ['Topics', join(b.tags)],
], [link('Read article', b.url)], join([b.date, b.readTime]))));

function shelf(key, title) {
  return list(key, title, data[key].map(item => page(item.title, item.title, [
    ['My notes', item.note], ['Rating', item.rating + '/5'],
  ], [link('Full list', web + '/' + key)], join([item.author || item.year, item.genre, item.status].filter(Boolean)))));
}

function settings(key, title, extra) {
  const { settings } = data[key];
  return page(key, title, [
    ...settings.map(s => [s.name, s.value]), extra,
  ], [link('Full setup', web + '/' + key)]);
}

// The interactive menu, search index and direct commands share these entries.
const sections = [
  about,
  work,
  list('experience', 'Experience', data.experience.map(job => page(job.company, job.company, [
    ['', join([job.title, job.type])],
    ...job.responsibilities.map(text => ['', text]),
    ['Stack', join(job.skills)],
  ], [cv], job.period))),
  page('skills', 'Skills', [
    ['Languages', join(skills.languages)], ['Frontend', join(skills.frontend)],
    ['Backend', join(skills.backend)], ['Tools & AI', join(skills.toolsAndAI)],
  ], [link('All projects', web + '/projects')]),
  page('education', 'Education', data.education.map(e => [
    e.institution, join([e.degree, e.period]) + '\n' + e.highlights.join('\n'),
  ]), [cv]),
  page('resume', 'Resume', [
    [profile.name, join([profile.role, profile.location])],
    ['Work', data.experience.map(e => join([e.company, e.title, e.period])).join('\n')],
    ['Education', join([data.education[0].degree, data.education[0].institution])],
    ['Availability', profile.availability],
  ], [cv, link('Resume PDF', resume.pdf), email]),
  writing,
  { ...page('github', 'GitHub', [], [github, source]), live: true },
  page('developers', 'APIs & MCP', [
    ['Public API', 'GET /api/v1/github returns stars, forks and repository counts. Use the cursor for the next page.'],
    ['MCP tools', join(['get_projects', 'get_blog_posts', 'get_github_stats'])],
    ['CLI', 'npx zuhaibrashid project traceora --json'],
  ], [
    link('Developer portal', developers.portal), link('MCP endpoint', developers.mcp),
    link('OpenAPI', developers.openapi), link('LLM index', developers.llms),
    link('Agent guide', developers.guide), source,
  ]),
  settings('setup', 'Editor setup', ['Extensions', join(site.extensions)]),
  settings('terminal', 'Terminal', ['CLI tools', join(site.utilities)]),
  page('gear', 'Gear', [
    ['Devices', join(site.gear.devices)], ['Software', join(site.gear.software)],
    ['Browser', join(site.gear.extensions)],
  ], [link('Full list', web + '/gears')]),
  shelf('books', 'Books'),
  shelf('movies', 'Movies'),
  { ...page('music', 'Listening', [], [website]), live: true },
  card,
];

const entries = sections.flatMap(section => [
  { entry: section, group: 'Menu' },
  ...(section.items || []).map(entry => ({ entry, group: section.title })),
]);

function search(query) {
  const text = query.toLowerCase().trim();
  const words = text.split(/\s+/);
  const results = [];
  for (const { entry, group } of entries) {
    const title = entry.title.toLowerCase();
    const id = entry.id.toLowerCase();
    const content = [group, id, title, entry.meta, ...(entry.blocks || []).flat(),
      ...(entry.links || []).map(item => item.label)].join(' ').toLowerCase();
    if (!words.every(word => content.includes(word))) continue;
    // A named project should appear above a passing mention in the bio.
    const rank = !text || title === text || id === text ? 0
      : title.includes(text) ? 1 : group === 'Menu' ? 3 : 2;
    results.push({ rank, entry: { ...entry, group } });
  }
  return results.sort((a, b) => a.rank - b.rank).map(result => result.entry);
}

module.exports = { data, sections, search, page, link, overview, work };
