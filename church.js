/* THE CHURCH'S DETAILS. This is the only file to change when a time, an address, a link, a sermon or an event changes.
   Two languages: { es: 'Spanish', en: 'English' }. Without en, the Spanish one shows in both. Leave something empty ('') and the page leaves it out.
   AFTER EVERY CHANGE raise the version number. Without that, phones keep showing the old page. */
const CHURCH = {
  version:   '0.10',
  site:      'https://messageoflife.church/',

  /* the services, in the order of the week */
  services: [
    { day: { es: 'Domingo',   en: 'Sunday' },    time: '10:30 AM' },
    { day: { es: 'Miércoles', en: 'Wednesday' }, time: '7:00 PM' }
  ],

  street:    '4447 Manson Pike',
  city:      'Murfreesboro',
  state:     'TN',
  zip:       '37129',
  spot:      { street: '4447 Manson Pike', at: [35.8742, -86.4915] },     // where the church stands, for the flight over the map: the street once more, and latitude and longitude as Google Maps shows them. The flight only starts while this street and the one above are the same
  phone:     '+1 (615) 931-7070',
  info:      'info@messageoflife.church',
  pastor:    'pastor@messageoflife.church',
  prayer:    'prayer@messageoflife.church',
  youtube:   'https://www.youtube.com/@MessageofLifeMinistries',

  whatsapp:  '',     // such as 'https://wa.me/16155551234'
  /* giving with Zelle: a picture of the church's code in the img folder, and the address inside that code, for people who are already on their phone. Change both together */
  zelleCode: '',
  zelle:     '',
  give:      '',     // link to the page of the company that takes the gifts
  giveSoon:  true,   // while that link is missing: true shows Give with 'Coming soon', false hides it. With a link this does nothing
  shop:      '',     // link to the online store

  /* this week's sermon in the Bible: its title and its verses, the way people say them. Numbers as in the Spanish Bible. Without verses ([]) the Bible leaves this part out */
  week: { title: { es: 'Una esperanza', en: 'One Hope' }, verses: ['Lucas 1:26-38', 'Lucas 1:35', 'Mateo 1:21-23', 'Juan 1:14', 'Romanos 15:13', 'Hebreos 10:23'] },

  /* newest first. video: link to the sermon on YouTube. pdf: a file in the sermons folder, one for each language */
  /* such as:  { title: { es: 'Título', en: 'Title' }, about: { es: 'Juan 3:16', en: 'John 3:16' }, video: 'https://youtu.be/...', pdf: { es: 'sermons/titulo.pdf', en: 'sermons/title.pdf' } } */
  sermons: [],
  /* such as:  { title: { es: 'Vigilia', en: 'Prayer night' }, about: { es: '5 de marzo, 7:00 PM', en: 'March 5, 7:00 PM' }, picture: 'img/vigilia.webp' } */
  events: [],
  /* such as:  { title: { es: 'Camiseta', en: 'T-shirt' }, picture: 'img/camiseta.webp' } */
  goods: []
};
