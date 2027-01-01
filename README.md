# Iglesia Mensaje de Vida | Message of Life Church

The website for messageoflife.church. It is plain HTML, CSS and JavaScript. There is nothing to install and nothing to build: what is in this repository is the website.

## Change a time, an address, a link or an event

Everything the church may need to change is in one file, [`church.js`](church.js).

1. Open `church.js` here on GitHub and tap the pencil.
2. Change the words between the quotes. Write Spanish after `es:` and English after `en:`.
3. Raise the number after `version`, for example from `'1.3'` to `'1.4'`. Phones keep a copy of the site for when there is no signal, and this number is what tells them to fetch the new one.
4. Tap **Commit changes**.
5. Wait a few minutes, open the site, and check that the new number shows at the bottom of the last screen.

An empty value (`''`) or an empty list (`[]`) is left out of the page, so never fill a gap with a guess.

## The store

The twelve products in the store are examples with "Coming soon". They are the list `goods` in `church.js`, one entry for each product. Take an entry out and that product is gone.

When the church has an online store, put its address in `shop`. "Coming soon" then goes away and every product's button opens that store. A product can also have its own address in `link`. Nobody ever pays on this site.

## Everything here is public

Anyone can read this repository, including old versions of every file. Keep out passwords, keys, private details, and photos of children without a parent's permission.

## If a change breaks the site

Put the last good version back first, then look for the cause.

- **You changed `church.js` by hand:** open it here, tap **History**, open the last good version, copy all of it, and paste it over the current one.
- **The change came in a pull request:** open that pull request, tap **Revert**, and merge the new one it makes.

Either way, raise `version` above the broken one, so phones fetch the site again.

## Try it on a computer

In this folder, run `python3 -m http.server` and open <http://localhost:8000>. Opening `index.html` by double-clicking it shows still pictures in place of the 3D.

## Move it to another host

Copy all the files except `CNAME` and `.nojekyll`, which only GitHub uses, to any host that serves plain files over HTTPS. Every path inside the site is relative, so it works at the top of a domain or in a folder. The address that people share is `site` in `church.js`, and `index.html` names it in the lines for the share picture (`og:url` and `og:image`).
