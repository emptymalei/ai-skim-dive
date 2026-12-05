// Slidebook's Astro integration.
// 1. Every component in src/pieces/ becomes usable from markdown as "::: name".
//    Astro needs each interactive component imported by name, so this writes src/generated/Piece.astro for you.
// 2. Saving a file in content/ reloads the preview.
// 3. After a build, links to scripts, styles and fonts are made relative, so dist/ works in any folder on any host.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT = /\.(svelte|jsx|tsx|vue|astro)$/;
export const pieceName = file => path.basename(file).replace(EXT, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export function writePieces(root) {
  const dir = path.join(root, 'src/pieces'), out = path.join(root, 'src/generated/Piece.astro');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => EXT.test(f)).sort() : [];
  const id = f => 'P_' + f.replace(/\W/g, '_');
  const src = `---
// Written by slidebook/integration.mjs from the files in src/pieces/. Do not edit.
${files.map(f => `import ${id(f)} from '../pieces/${f}';`).join('\n')}
const { name, props = {} } = Astro.props;
---
${files.map(f => f.endsWith('.astro') ? `{name === '${pieceName(f)}' && <${id(f)} {...props} />}` : `{name === '${pieceName(f)}' && <${id(f)} client:visible {...props} />}`).join('\n')}
`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== src) fs.writeFileSync(out, src);
  return files.map(pieceName);
}

export default function slidebook() {
  let root;
  return {
    name: 'slidebook',
    hooks: {
      'astro:config:setup'({ config, updateConfig }) {
        root = fileURLToPath(config.root);
        writePieces(root);
        updateConfig({ vite: { plugins: [{
          name: 'slidebook-watch',
          configureServer(server) {
            const content = path.join(root, 'content'), pieces = path.join(root, 'src/pieces');
            server.watcher.add(content);
            server.watcher.on('all', (event, file) => {
              if (file.startsWith(pieces) && (event === 'add' || event === 'unlink')) writePieces(root);
              if (file.startsWith(content)) server.ws.send({ type: 'full-reload' });
            });
          },
        }] } });
      },
      'astro:build:done'({ dir }) {
        const out = fileURLToPath(dir);
        const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
        for (const f of walk(out).filter(f => /\.(html|css)$/.test(f))) {
          const up = path.relative(path.dirname(f), out).split(path.sep).join('/');
          const prefix = up ? up + '/' : './';
          // url(/assets/...) in styles: the formula fonts, for one
          let text = fs.readFileSync(f, 'utf8').replace(/url\((['"]?)\/(?!\/)/g, (_, q) => `url(${q}${prefix}`);
          if (f.endsWith('.html')) text = text.replace(/\b(href|src|component-url|renderer-url|before-hydration-url)="\/(?!\/)/g, (_, a) => `${a}="${prefix}`);
          fs.writeFileSync(f, text);
        }
      },
    },
  };
}
