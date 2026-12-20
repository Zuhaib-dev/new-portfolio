#!/usr/bin/env node

const { Command, Option } = require('commander');
const chalk = require('chalk');
const { name, version } = require('./package.json');
const { sections, data, search, overview, work, recruiter, recruiterData } = require('./lib/portfolio');
const { loadLive, livePage, unavailable } = require('./lib/live');
const { dimensions, documentLines, theme, themes, wrap } = require('./lib/design');
const { frame, createView } = require('./lib/screens');
const { interactive } = require('./lib/interactive');

const program = new Command()
  .name(name).version(version).allowExcessArguments(false)
  .description('Zuhaib Rashid  /  Explore my work, writing and life in Kashmir.')
  .option('--json', 'Emit JSON for tools and scripts')
  .option('--plain', 'Print unstyled text without prompts')
  .option('--preview', 'Print the portrait and menu once')
  .option('--no-interactive', 'Print a profile without prompting')
  .option('--no-motion', 'Disable the intro, transitions and spinner')
  .option('--no-clear', 'Render inline and leave the last screen in scrollback')
  .option('--no-color', 'Use monochrome output')
  .option('--offline', 'Skip all live requests')
  .addOption(new Option('--theme <name>', 'Terminal palette').choices(themes).default('dark'))
  .addHelpText('after', '\nExamples:\n  npx zuhaibrashid\n  npx zuhaibrashid project traceora\n  npx zuhaibrashid search webgl --json');

function options() {
  const opts = program.opts();
  const plain = opts.plain || (!process.stdout.isTTY && !opts.preview);
  const level = plain || !opts.color || process.env.NO_COLOR !== undefined ? 0 : chalk.level;
  const motion = opts.motion && !process.env.CI && !process.env.NO_MOTION;
  return { ...opts, plain, level, motion };
}

const json = value => console.log(JSON.stringify(value, null, 2));
const colors = opts => theme(opts.level, opts.theme);
const textWidth = () => Math.max(1, Math.min(96, (process.stdout.columns || 80) - 2));
if (process.argv.slice(2).includes('--json')) {
  program.configureOutput({ writeErr: message => json({ error: 'invalid_arguments', message: message.trim() }) });
}

function show(entry, opts) {
  const { lines } = documentLines(entry, textWidth(), colors(opts), opts.plain);
  console.log(lines.join('\n'));
}

program.action(() => {
  const opts = options();
  if (opts.json) return json(data);
  if (opts.preview && !opts.plain) {
    const layout = dimensions(process.stdout.columns || 80, Math.max(24, process.stdout.rows || 24));
    return console.log(frame(createView(), layout, colors(opts)).join('\n'));
  }
  if (opts.plain || !opts.interactive || !process.stdin.isTTY || !process.stdout.isTTY ||
      typeof process.stdin.setRawMode !== 'function') return show(overview, opts);
  interactive(opts, opts.level);
});

async function showLive(section, opts) {
  const id = section.id;
  try {
    if (opts.offline) throw new Error('offline');
    const result = await loadLive(id, { project: section.project });
    if (opts.json) return json({ [id]: result });
    show(livePage(section, result), opts);
  } catch {
    process.exitCode = 1;
    const fallback = unavailable(section, opts.offline);
    const code = id === 'github' ? 'github_stats_unavailable' : id + '_unavailable';
    const message = fallback.blocks[0][1];
    if (opts.json) return json({ [id]: null, error: { code, message } });
    console.error(message + '  ' + fallback.links[0].url);
  }
}

for (const section of sections) {
  const command = program.command(section.id).description(section.title + (section.live ? ' (live)' : ''));
  if (section.id === 'contact') command.alias('links');
  if (section.id === 'blogs') command.alias('writing');
  if (section.id === 'music') command.alias('listening');
  command.action(async () => {
    const opts = options();
    const id = section.id;
    if (!section.live) {
      const key = ['about', 'contact'].includes(id) ? 'profile' : id;
      if (opts.json) return json({ [key]: data[key] });
      return show(id === 'about' ? { ...section, title: data.profile.name } : section, opts);
    }
    return showLive(section, opts);
  });
}

program.command('recruiter').description('Hiring brief, selected work and resume').action(() => {
  const opts = options();
  if (opts.json) return json({ recruiter: recruiterData });
  show(recruiter, opts);
});

program.command('stats <slug>').description('Live GitHub stars and npm downloads where available').action(slug => {
  const opts = options();
  const project = work.items.find(item => item.id === slug.toLowerCase());
  if (project?.stats) return showLive(project.stats, opts);
  process.exitCode = 1;
  const availableProjects = work.items.filter(item => item.stats).map(item => item.id);
  if (opts.json) return json({ error: project ? 'no_public_metrics' : 'project_not_found', slug, availableProjects });
  console.error('No public stats for this project. Try ' + availableProjects.join(', '));
});

program.command('project <slug>').description('Project detail, stack, demo and source').action(slug => {
  const opts = options();
  const project = data.projects.find(item => item.slug === slug.toLowerCase());
  if (!project) {
    process.exitCode = 1;
    const availableProjects = data.projects.map(item => item.slug);
    if (opts.json) return json({ error: 'project_not_found', slug, availableProjects });
    return console.error('Unknown project. Try ' + availableProjects.join(', '));
  }
  if (opts.json) return json({ project });
  show(work.items.find(item => item.id === project.slug), opts);
  if (project.quickstart) console.log('\nSetup guide  /  npx zuhaibrashid quickstart ' + project.slug);
  if (project.github || project.npm) console.log('Live stats   /  npx zuhaibrashid stats ' + project.slug);
});

program.command('quickstart <slug>').description('Read a project setup guide and code examples').action(slug => {
  const opts = options();
  const entry = work.items.find(item => item.id === slug.toLowerCase());
  if (!entry?.guide) {
    process.exitCode = 1;
    const availableProjects = work.items.filter(item => item.guide).map(item => item.id);
    if (opts.json) return json({ error: 'quickstart_not_found', slug, availableProjects });
    return console.error('No guide available. Try ' + availableProjects.join(', '));
  }
  if (opts.json) return json({ quickstart: data.projects.find(p => p.slug === entry.id).quickstart });
  show(entry.guide, opts);
});

program.command('search <terms...>').description('Search across the portfolio').action(terms => {
  const opts = options();
  const results = search(terms.join(' ')).map(({ id, title, group, links, matchLink, project }) => ({
    id, title, group, url: links?.[matchLink ?? 0]?.url,
    ...(id === 'stats' && { command: 'stats ' + project.slug }),
    ...(matchLink !== undefined && { label: links[matchLink].label }),
  }));
  if (opts.json) return json({ results });
  if (!results.length) return console.log('No matches.');
  const t = colors(opts);
  const print = line => console.log(opts.plain ? line : wrap(line, textWidth()).join('\n'));
  for (const result of results) {
    print(t.accent(result.group) + '  /  ' + t.ink(result.title) + (result.label ? '  /  ' + result.label : ''));
    if (result.command) print('npx zuhaibrashid ' + result.command);
    if (result.url) print(result.url);
  }
});

program.parseAsync().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
