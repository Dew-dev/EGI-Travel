# EGI Travel

EGI Travel’s English-language B2B website covers Tashkent and Samarkand. The build generates 19 server-rendered pages and a Cloudflare Worker with no runtime package dependencies.

## Preview

Use Node.js 24 or later.

```sh
npm run build
npm run preview
```

The preview binds to `127.0.0.1:4173`. It stores test inquiries in `.local/inquiries.sqlite`. The build validates internal page links, asset references and the primary heading on every page.

## Content

The [English catalog](src/content/en.mjs) contains destinations, hotel partners, sample itineraries, services and photo credits. Add a destination with a unique ID and associate its hotels and itineraries with that ID. The generator produces the corresponding detail pages and updates the directories, city menus and sitemap. Templates are in [render.mjs](src/render.mjs). Media and font licenses are in [public](public/).

## Hosting and inquiries

The Sites build entrypoint is `dist/server/index.js`. The hosting manifest binds a D1 database named `INQUIRIES`. The checked-in SQL migration creates the `inquiries` table.

Successful submissions return a reference and save the inquiry in the private Site database. The Site owner can read submissions in Sites’ database tools. For direct email, the contact page uses `secretary@egiresources.com` from the hospitality magazine.

The production canonical origin in the catalog is `https://egi-travel.com`. Serving the site there requires an active hosting domain association and DNS records for the domain.
