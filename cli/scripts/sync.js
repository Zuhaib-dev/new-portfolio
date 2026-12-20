// Run from a checkout with the portfolio's dependencies installed.
// Only the resulting JSON ships with the CLI.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const sharp = require('sharp');

const root = path.resolve(__dirname, '../..');
const assets = path.resolve(__dirname, '../assets');

// Read static data from the site without executing React modules or importing server code.
function fromSite(file, name, fields) {
  const source = ts.createSourceFile(file, fs.readFileSync(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest);
  const declaration = source.statements.filter(ts.isVariableStatement)
    .flatMap(s => s.declarationList.declarations).find(d => d.name.getText(source) === name);
  const array = declaration?.initializer;
  if (!array || !ts.isArrayLiteralExpression(array) || !array.elements.length) {
    throw new Error('Missing ' + name + ' in ' + file);
  }

  function read(node, keys) {
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(item => read(item, keys));
    if (ts.isObjectLiteralExpression(node)) {
      return Object.fromEntries(keys.flatMap(field => {
        const [key, nested] = typeof field === 'string' ? [field, []] : field;
        const prop = node.properties.find(p => p.name?.text === key.replace('?', ''));
        if (!prop && key.endsWith('?')) return [];
        if (!prop?.initializer) throw new Error('Missing ' + key + ' in ' + name);
        return [[prop.name.text, read(prop.initializer, nested)]];
      }));
    }
    throw new Error('Expected literal ' + name + ' data in ' + file);
  }
  return read(array, Array.isArray(fields) ? fields : fields.split(' '));
}

function portfolio() {
  const projects = fromSite('lib/projects-data.ts', 'projects', [
    'slug', 'title', 'description', 'tags', 'demoUrl?', 'githubUrl?', 'npmUrl?',
    ['quickstart?', ['intro', 'dependencies', ['steps', ['title', 'description', 'language', 'code']]]],
  ]);
  const categories = fromSite('components/skills.tsx', 'skillCategories', ['title', ['skills', ['name']]]);
  const names = (file, name) => fromSite(file, name, 'name').map(item => item.name);
  const gear = 'app/gears/page.tsx';
  // These two site links point to a Pages demo and an obsolete repo name.
  // Only replace the known URLs so future site corrections take precedence.
  const repository = new Map([
    ['https://zuhaib-dev.github.io/Friend-circle', 'https://github.com/Zuhaib-dev/Friend-circle'],
    ['https://github.com/Zuhaib-dev/DealDrop', 'https://github.com/Zuhaib-dev/pricetracker'],
  ]);
  return {
    projects: projects.map(p => ({
      slug: p.slug,
      name: p.slug === 'roomify' ? 'Roomify' : p.title,
      // Keep changing usage figures out of the offline snapshot.
      description: p.description.replace(/ Used by [\d,.]+K?\+? developers per week\.$/i, ''),
      stack: p.tags,
      url: p.demoUrl?.replace(/\/\/$/, '/'),
      github: repository.get(p.githubUrl) || (p.githubUrl?.startsWith('https://github.com/') ? p.githubUrl : undefined),
      ...(p.npmUrl && { npm: p.npmUrl }),
      ...(p.quickstart && { quickstart: p.quickstart }),
    })),
    blogs: fromSite('lib/blogs.ts', 'blogs', 'slug title date readTime description tags'),
    skills: Object.fromEntries(categories.map(c => [c.title, c.skills.map(s => s.name)])),
    experience: fromSite('components/experience.tsx', 'experiences', 'company title type period responsibilities skills'),
    education: fromSite('components/education.tsx', 'education', 'institution degree period highlights'),
    books: fromSite('app/books/page.tsx', 'books', 'title author status genre rating note'),
    movies: fromSite('app/movies/page.tsx', 'movies', 'title genre year rating note'),
    setup: fromSite('app/setup/page.tsx', 'editorSettings', 'name value'),
    extensions: names('app/setup/page.tsx', 'extensions'),
    terminal: fromSite('app/terminal/page.tsx', 'terminalConfig', 'name value'),
    utilities: names('app/terminal/page.tsx', 'cliTools'),
    gear: { devices: names(gear, 'devices'), software: names(gear, 'software'), extensions: names(gear, 'extensions') },
  };
}

// Each braille cell covers two columns and four rows of the ink drawing.
// Dither the midtones so the shaded shirt stays distinct from the linework.
async function portrait(columns) {
  const width = columns * 2;
  const pixels = await sharp(path.join(root, 'public/profilePic.png'))
    .extract({ left: 52, top: 72, width: 360, height: 360 })
    .resize(width, width).greyscale().raw().toBuffer();
  const bits = [1, 2, 4, 64, 8, 16, 32, 128];
  const threshold = [195, 105, 225, 145, 85, 186, 110, 74];
  return Array.from({ length: columns / 2 }, (_, y) => {
    let row = '';
    for (let x = 0; x < width; x += 2) {
      let mask = 0;
      for (let i = 0; i < 8; i++) {
        const index = (y * 4 + i % 4) * width + x + Math.floor(i / 4);
        if (pixels[index] < threshold[i]) mask |= bits[i];
      }
      row += mask ? String.fromCharCode(0x2800 + mask) : ' ';
    }
    return row.trimEnd();
  });
}

async function sync() {
  const data = portfolio();
  const portraits = {};
  for (const size of [16, 20, 26, 32, 38, 46]) portraits[size] = await portrait(size);
  fs.mkdirSync(assets, { recursive: true });
  for (const [name, value] of Object.entries({ portfolio: data, portraits })) {
    fs.writeFileSync(path.join(assets, name + '.json'), JSON.stringify(value, null, 2) + '\n');
  }
  console.log('Synced %d projects, %d articles and %d portrait sizes.',
    data.projects.length, data.blogs.length, Object.keys(portraits).length);
}

sync().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
