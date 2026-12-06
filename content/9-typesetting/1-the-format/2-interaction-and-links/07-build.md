# Write, save, and the page updates.

`npm run dev` shows your chapter at localhost:4321 while you write.

???

# Commands

```bash
npm install        # once, to fetch Astro and Svelte
npm run dev        # preview, reloading on every save
npm run build      # build the whole site into dist/
npm run preview    # look at the built site
```

You need a current Node.js: version 22.23 or newer, or 24. The finished site is the `dist/` folder: plain files that any static host can serve, from any folder.

The build prints a line for each problem it finds, with the file and line number: broken links, unknown pieces, unclosed `:::` blocks, slides with the same name, and slides that carry too many words. Errors stop the build, so a broken site can't be published by accident.
