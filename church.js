/* THE CHURCH'S DETAILS. This is the only file to change when a time, an address, a link, a sermon or an event changes.
   Two languages: { es: 'Spanish', en: 'English' }. Without en, the Spanish one shows in both. Leave something empty ('') and the page leaves it out.
   AFTER EVERY CHANGE raise the version number. Without that, phones keep showing the old page. */
const CHURCH = {
  version:   '0.17',
  site:      'https://messageoflife.church/',

  /* the services, in the order of the week. doors: when the doors open. It shows on 'Your first visit', and may be left out */
  services: [
    { day: { es: 'Domingo',   en: 'Sunday' },    time: '10:30 AM', doors: '10:00 AM' },
    { day: { es: 'Miércoles', en: 'Wednesday' }, time: '7:00 PM' }
  ],
  /* what else happens every week at the church. It shows on Events, under 'Every week', in order of day and time together with the services */
  weekly: [
    { day: { es: 'Domingo',   en: 'Sunday' },    time: '9:00 – 10:00 AM', what: { es: 'Estudio bíblico', en: 'Bible study' } },
    { day: { es: 'Sábado',    en: 'Saturday' },  time: '8:30 AM',         what: { es: 'Ayuno', en: 'Fasting' } }
  ],

  street:    '4447 Manson Pike',
  city:      'Murfreesboro',
  state:     'TN',
  zip:       '37129',
  spot:      { street: '4447 Manson Pike', at: [35.8742, -86.4915] },     // where the church stands, for the flight over the map: the street once more, and latitude and longitude as Google Maps shows them. The flight only starts while this street and the one above are the same
  phone:     '+1 (629) 251-4338',
  info:      'info@messageoflife.church',
  pastor:    'pastor@messageoflife.church',
  prayer:    'prayer@messageoflife.church',
  youtube:   'https://www.youtube.com/@MessageofLifeMinistries',

  /* Your first visit: what people want to know before they come. It shows under the times and the address, in this order. Without an answer ('') a question is left out */
  first: [
    { ask: { es: 'Estacionamiento', en: 'Parking' },        tell: { es: 'Gratis, en la iglesia.', en: 'Free, at the church.' } },
    { ask: { es: 'Cuánto dura el servicio', en: 'How long a service lasts' },  tell: { es: 'Más o menos de hora y media a una hora y 45 minutos.', en: 'About an hour and a half to an hour and 45 minutes.' } },
    { ask: { es: 'Idioma', en: 'Language' },                tell: { es: 'Predicamos en español. Con unos audífonos puedes escuchar el mensaje en inglés mientras se predica.', en: 'We preach in Spanish. With a headset, you can hear the message in English as it’s preached.' } },
    { ask: { es: 'Niños', en: 'Children' },                 tell: { es: 'Empiezan contigo y durante la prédica van a la escuela dominical.', en: 'They start with you and go to Sunday school during the sermon.' } },
    { ask: { es: 'Cómo vestirte', en: 'What to wear' },     tell: { es: 'Ven como estés. No hay un código de vestir.', en: 'Come as you are. There is no dress code.' } }
  ],

  /* Who we are. photo: a file in the img folder, such as 'img/pastor.webp'. about: a few lines. Without a name the pastor is left out */
  leader: { name: 'Cristian Agüero', title: { es: 'Pastor', en: 'Pastor' }, photo: '', about: { es: '', en: '' } },
  /* What we believe, one line each. Add or change a line only with the pastor's OK. An empty list ([]) is left out */
  believe: [
    { es: 'La Biblia es la Palabra de Dios y guía nuestra vida.', en: 'The Bible is God’s Word, and it guides how we live.' },
    { es: 'Hay un solo Dios: Padre, Hijo y Espíritu Santo.', en: 'There is one God: Father, Son and Holy Spirit.' },
    { es: 'Jesús murió por nuestros pecados y resucitó. Somos salvos por gracia cuando nos arrepentimos y creemos en Él.', en: 'Jesus died for our sins and rose again. We are saved by grace when we repent and believe in Him.' },
    { es: 'Bautizamos en agua a quienes deciden seguir a Jesús.', en: 'We baptize in water those who decide to follow Jesus.' },
    { es: 'El Espíritu Santo nos llena de poder, nos da dones, y Dios todavía sana hoy.', en: 'The Holy Spirit fills us with power, gives us gifts, and God still heals today.' },
    { es: 'Jesús viene otra vez.', en: 'Jesus is coming back.' }
  ],
  /* the short line under 'Ask for prayer'. Only while somebody really reads that mailbox and answers. Empty ('') leaves it out */
  prayerTeam: { es: 'Nuestro equipo te responderá', en: 'Our team will answer you' },

  whatsapp:  '',     // such as 'https://wa.me/16155551234'
  /* giving with Zelle: a picture of the church's code in the img folder, and the address inside that code, for people who are already on their phone. Change both together */
  zelleCode: '',
  zelle:     '',
  give:      '',     // link to the page of the company that takes the gifts
  giveSoon:  true,   // while that link is missing: true shows Give with 'Coming soon', false hides it. With a link this does nothing
  shop:      '',     // link to the online store
  shopSoon:  true,   // while that link is missing: true shows the store with 'Coming soon', false hides it. With a link, here or on a product below, this does nothing

  /* small groups, while the church gets them ready: the page with the candles. soon: true shows it in the menu with 'Coming soon', false hides it. tell: the sentence on that page */
  groups: { soon: true, tell: { es: 'Pocas personas, una Biblia abierta y tiempo para orar juntos.', en: 'A few people, an open Bible and time to pray together.' } },

  /* this week's sermon in the Bible: its title and its verses, the way people say them. Numbers as in the Spanish Bible. Without verses ([]) the Bible leaves this part out */
  week: { title: { es: 'Una esperanza', en: 'One Hope' }, verses: ['Lucas 1:26-38', 'Lucas 1:35', 'Mateo 1:21-23', 'Juan 1:14', 'Romanos 15:13', 'Hebreos 10:23'] },

  /* newest first. video: link to the sermon on YouTube. pdf: a file in the sermons folder, one for each language */
  /* such as:  { title: { es: 'Título', en: 'Title' }, about: { es: 'Juan 3:16', en: 'John 3:16' }, video: 'https://youtu.be/...', pdf: { es: 'sermons/titulo.pdf', en: 'sermons/title.pdf' } } */
  sermons: [
    { title: { es: 'Una esperanza: El nacimiento de Jesús', en: 'One Hope: The Birth of Jesus' }, about: { es: 'Lucas 1:35', en: 'Luke 1:35' }, video: '', pdf: { es: 'sermons/una-esperanza-es.pdf', en: 'sermons/una-esperanza-en.pdf' } }
  ],
  /* such as:  { title: { es: 'Vigilia', en: 'Prayer night' }, about: { es: '5 de marzo, 7:00 PM', en: 'March 5, 7:00 PM' }, picture: 'img/vigilia.webp' } */
  events: [],
  /* the store: one line for each product, in the order they come by. Take a line out and the product is gone. id: which 3D product it is, so leave that as it is.
     link: the page where that product is sold. Without one, and without shop above, its button writes an email to the church. These twelve are examples until the church decides what to sell */
  goods: [
    { id: 'tee', title: { es: 'Camiseta', en: 'T-shirt' }, link: '', about: { es: 'Algodón suave, con el nombre de la iglesia al frente.', en: 'Soft cotton, with the church’s name on the front.' } },
    { id: 'crew', title: { es: 'Sudadera', en: 'Sweatshirt' }, link: '', about: { es: 'Gruesa y abrigadora, con un logo pequeño bordado en el pecho.', en: 'Thick and warm, with a small logo stitched on the chest.' } },
    { id: 'cap', title: { es: 'Gorra', en: 'Cap' }, link: '', about: { es: 'Visera curva y logo bordado. Se ajusta por detrás.', en: 'Curved brim and a stitched logo. Adjusts at the back.' } },
    { id: 'beanie', title: { es: 'Gorro tejido', en: 'Beanie' }, link: '', about: { es: 'Tejido, con una etiqueta de la iglesia. Para los días fríos.', en: 'Knitted, with a church label. For cold days.' } },
    { id: 'tumbler', title: { es: 'Termo', en: 'Tumbler' }, link: '', about: { es: 'Acero, con el logo de la iglesia. Para café, té o agua.', en: 'Steel, with the church’s logo. For coffee, tea or water.' } },
    { id: 'mug', title: { es: 'Taza', en: 'Mug' }, link: '', about: { es: 'Cerámica, con el logo de la iglesia a todo color.', en: 'Ceramic, with the church’s logo in full color.' } },
    { id: 'coffee', title: { es: 'Café', en: 'Coffee' }, link: '', about: { es: 'Mezcla de la iglesia, para la casa o para regalar.', en: 'A church blend, for home or as a gift.' } },
    { id: 'tote', title: { es: 'Bolsa de tela', en: 'Tote bag' }, link: '', about: { es: 'Lona gruesa. Caben la Biblia, el cuaderno y las compras.', en: 'Heavy canvas. Room for your Bible, a notebook and groceries.' } },
    { id: 'journal', title: { es: 'Cuaderno', en: 'Journal' }, link: '', about: { es: 'Para tus notas de la prédica, con bolígrafo.', en: 'For your sermon notes, with a pen.' } },
    { id: 'stickers', title: { es: 'Calcomanías', en: 'Stickers' }, link: '', about: { es: 'Cuatro diseños para tu termo, tu laptop o tu carro.', en: 'Four designs for your tumbler, your laptop or your car.' } },
    { id: 'keychain', title: { es: 'Llavero', en: 'Keychain' }, link: '', about: { es: 'Metal dorado y esmalte azul, con el logo.', en: 'Gold-colored metal and blue enamel, with the logo.' } },
    { id: 'ornament', title: { es: 'Adorno de Navidad', en: 'Christmas ornament' }, link: '', about: { es: 'Una esfera para el árbol, con el logo en dorado.', en: 'A ball for the tree, with the logo in gold.' } }
  ]
};
