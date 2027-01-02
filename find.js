/* What search engines read about the church, and visitors don't see: name, address, phone and the times of the services, in the form Google asks for (schema.org),
   and a line with the times and the address for under a search result. It is made from church.js when the page opens, so a time is still changed in one place only.
   Only what also stands on the site belongs in here: no ratings, nothing that nobody confirmed. What is missing or can't be read for sure is left out, never guessed.
   The page works the same without this file. To see what Google makes of it: https://search.google.com/test/rich-results */
if (!DRAFT) {
  const C = CHURCH, two = n => String(n).padStart(2, '0'), plain = s => (s || '').normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase().replace(/^(domingo|sabado)s$/, '$1');
  /* '7:00 PM' as minutes of the day, and minutes as '19:00'. '7:00' alone could be morning or evening, so it doesn't count */
  const mins = t => { const m = /^\s*(\d{1,2})(?:[:.](\d{2}))?\s*(?:([ap])\.?\s?m\.?)?\s*$/i.exec(t || ''); return !m || m[2] > 59 || (m[3] ? m[1] < 1 || m[1] > 12 : m[1] < 13 || m[1] > 23) ? -1 : (m[3] ? m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0) : +m[1]) * 60 + +(m[2] || 0) }, clock = n => two(Math.floor(n / 60) % 24) + ':' + two(n % 60);
  const DAYS = { domingo: 'Sunday', lunes: 'Monday', martes: 'Tuesday', miercoles: 'Wednesday', jueves: 'Thursday', viernes: 'Friday', sabado: 'Saturday' };
  /* the hours of the services, from the time the doors open until the end. What is in `weekly` stays out on purpose: these are the hours of the listing on Google Maps.
     One line that can't be read (two times, 'every second Friday') leaves all of them out. Half a week would say that the church is closed on the other day */
  const last = Math.round(+C.lasts) || 0, hours = WEEK.map(s => { const d = DAYS[/^\s*\S+\s*$/.test(s.day.es || '') ? plain(s.day.es) : ''], at = mins(s.time), open = mins(s.doors); return d && at >= 0 && { '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/' + d, opens: clock(open >= 0 && open < at && at - open <= 120 ? open : at), closes: last >= 15 && last < 600 ? clock(at + last) : '' } });
  /* 'Domingo / Sunday 10:30 AM, Miércoles / Wednesday 7:00 PM. 4447 Manson Pike, Murfreesboro, TN. Español, con inglés en vivo. Spanish, with live English.' Search engines cut off what is much longer */
  const line = [WEEK.map(s => `${[...new Set([s.day.es, s.day.en])].filter(Boolean).join(' / ')} ${s.time}`).join(', '), join(C.street, C.city, C.state), 'Español, con inglés en vivo', 'Spanish, with live English'].filter(Boolean).join('. ') + '.'; document.querySelector('meta[name=description]').content = line;
  const full = f => C.site.replace(/\/?$/, '/') + f, spot = [].concat(C.spot && C.spot.street === C.street && C.spot.at || []).map(n => n === '' ? NaN : +n), facts = {
    '@context': 'https://schema.org', '@type': ['Church', 'LocalBusiness'], '@id': full('#church'), name: 'Message of Life Church', alternateName: 'Iglesia Mensaje de Vida', url: full(''), description: line, image: full('img/share.jpg'), logo: full('icon-512.png'),
    telephone: C.phone, email: C.info, knowsLanguage: ['es', 'en'], sameAs: C.youtube,
    address: { '@type': 'PostalAddress', streetAddress: C.street, addressLocality: C.city, addressRegion: C.state, postalCode: C.zip, addressCountry: 'US' },
    geo: spot.length === 2 && spot.every(isFinite) && { '@type': 'GeoCoordinates', latitude: spot[0].toFixed(5), longitude: spot[1].toFixed(5) },
    openingHoursSpecification: hours.length && hours.every(Boolean) && hours
  };
  document.head.append(Object.assign(document.createElement('script'), { type: 'application/ld+json', textContent: JSON.stringify(facts, (k, v) => v || undefined) }));
}
