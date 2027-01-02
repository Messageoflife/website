# Iglesia Mensaje de Vida | Message of Life Church

The website for messageoflife.church. It is plain HTML, CSS and JavaScript. There is nothing to install and nothing to build: what is in this repository is the website.

## Change a time, an address, a link or an event

Everything the church may need to change is in one file, [`church.js`](church.js).

1. Open `church.js` here on GitHub and tap the pencil.
2. Change the words between the quotes. Write Spanish after `es:` and English after `en:`.
3. Raise the number after `version`, for example from `'1.3'` to `'1.4'`. Phones keep a copy of the site for when there is no signal, and this number is what tells them to fetch the new one.
4. Tap **Commit changes**.
5. Wait a few minutes, open the site, and check that the new number shows at the bottom of the last screen.
6. Put a new time, address or phone number into the church's listing on Google Maps too, the same day. The listing is separate from this site, and many people see only the listing.

An empty value (`''`) or an empty list (`[]`) is left out of the page, so never fill a gap with a guess.

The services are in `services`. Anything else that happens every week, such as the Bible study, is in `weekly`. Something on one date goes in `events`.

## Add a sermon to read

Put one PDF for each language in the folder `sermons`. In `church.js`, find `sermons` and add a line at the top of the list, like the one that is there: title, Bible passage, and the two files. The pages Sermons and Sermon PDFs show it by themselves. Raise the version number. Everything in this folder is public, so only put in what the pastor has approved.

## Change the sermon verses in the Bible each week

In `church.js`, find `week`. Put the title of the sermon in both languages, and its verses the way people say them, in Spanish: `'Lucas 1:26-38'`. The English side finds the same verses by itself. With an empty list (`verses: []`) the Bible leaves this part out.

## The Bible and the verse of the day

The Bible is Reina-Valera 1909 and the King James Version, both free for everyone to use. Its text is in the folder `b`. Phones keep that text in a copy of its own, so a new version number does not make them download it again. If a verse is ever corrected, change the name of that copy too: in `bible.js`, `bible-1` becomes `bible-2`. The 366 verses of the day, one for each day of the year, are in `daily.json`.

## If the church moves

Change `street`, `city`, `state` and `zip` in `church.js`, and also `spot`. A tap on the address flies over the streets of Murfreesboro to that spot before the map opens: Apple Maps on an iPhone or iPad, Google Maps everywhere else. In `spot`, write the street once more after `street`, and after `at` the place of the building. To find it, hold your finger on the building in Google Maps: the two numbers that come up, such as 35.8742 and -86.4915, go there. While the two streets are not the same, the address opens Google Maps at once, without the flight. So a forgotten `spot` never shows a wrong place.

`map.json` holds the streets of Murfreesboro only. If the church leaves the town, write `spot: null`, and change Murfreesboro in the first lines of `index.html`. The picture `img/share.jpg` names the town too. The streets come from the US Geological Survey and are free for everyone to use.

## Change 'Your first visit' and 'Who we are'

Both pages are filled from `church.js`. `first` holds the questions and answers, such as how long a service lasts, children or parking. A question without an answer does not show. `leader` is the pastor: name, photo and a few lines. `believe` is what the church believes, one line each: change those only with the pastor's OK. `prayerTeam` is the short line under "Ask for prayer". Empty it if nobody reads that mailbox. Raise `version` afterwards, as above.

## Change the verses of the memory games

They are in [`memory/verses.js`](memory/verses.js), each one with its book, chapter and verse in both languages. The first ones in the list come first in the games. The verse of the day comes from `daily.json`. Raise `version` in `church.js` afterwards, as above.

## Change the voice of the children's game

`kids.html` is the game for children who can't read yet. Its voice is a computer voice, one file for each verse and language in `kids/voice/`. Each file holds the parts of the verse, then where it is written, then "Amen". To use a person's voice, record the same words, save them under the same name and write the new times in [`kids/verses.js`](kids/verses.js). Raise `version` in `church.js` afterwards, as above, and also the number in `voice-1` in [`sw.js`](sw.js). Otherwise phones that already have the old voice keep it.

A new verse also needs the names of its two sound files in the list `VOICES` in [`sw.js`](sw.js), and a file that you delete has to come out of that list. Otherwise the verse has no voice when there is no signal.

## The store

The twelve products in the store are examples with "Coming soon". They are the list `goods` in `church.js`, one entry for each product. Take an entry out and that product is gone. Leave at least one: with an empty list the store is not in the menu, even when `shop` has an address.

When the church has an online store, put its address in `shop`. "Coming soon" then goes away and every product's button opens that store. A product can also have its own address in `link`. Nobody ever pays on this site. Raise `version` in `church.js` afterwards, as above.

## What Google reads

`find.js` tells search engines the name, the address, the phone number and the times of the services. It takes them from `church.js` when the page opens, so there is nothing to change in it. Google can take some weeks to notice a new time.

- Write one day and one time in each line of `services`, such as `7:00 PM`. Anything else still shows on the page, but the hours are then left out for search engines.
- `lasts` is how many minutes a service lasts at most. Search engines work out the end of the service from it. If the services become longer or shorter, change `lasts` and also the answer under `first`.
- The title of the page stands in the first lines of `index.html`.
- `sitemap.xml` names the one page that Google should show. The games stay out of it, because they don't say when and where the church meets.

To see what Google reads, put the address of the site into the [Rich Results Test](https://search.google.com/test/rich-results).

## Everything here is public

Anyone can read this repository, including old versions of every file. Keep out passwords, keys, private details, and photos of children without a parent's permission.

## If a change breaks the site

Put the last good version back first, then look for the cause.

- **You changed a file by hand, such as `church.js`:** open it here, tap **History**, open the last good version, copy all of it, and paste it over the current one.
- **The change came in a pull request:** open that pull request, tap **Revert**, and merge the new one it makes.

Either way, raise `version` above the broken one, so phones fetch the site again.

## Try it on a computer

In this folder, run `python3 -m http.server` and open <http://localhost:8000>. Opening `index.html` by double-clicking it shows still pictures in place of the 3D.

## Move it to another host

Copy all the files except `CNAME` and `.nojekyll`, which only GitHub uses, to any host that serves plain files over HTTPS. Every path inside the site is relative, so it works at the top of a domain or in a folder. The address that people share is `site` in `church.js`. It also stands in several of the first lines of `index.html`, in `robots.txt` and in `sitemap.xml`.
