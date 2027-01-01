/* THE CHURCH'S DETAILS. This is the only file to change when a time, an address, a link, a sermon or an event changes.
   Two languages: { es: 'Spanish', en: 'English' }. Without en, the Spanish one shows in both. Leave something empty ('') and the page leaves it out.
   AFTER EVERY CHANGE raise the version number. Without that, phones keep showing the old page. */
const CHURCH = {
  version:   '0.13',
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
  shopSoon:  true,   // while that link is missing: true shows the store with 'Coming soon', false hides it. With a link, here or on a product below, this does nothing

  /* this week's sermon in the Bible: its title and its verses, the way people say them. Numbers as in the Spanish Bible. Without verses ([]) the Bible leaves this part out */
  week: { title: { es: 'Una esperanza', en: 'One Hope' }, verses: ['Lucas 1:26-38', 'Lucas 1:35', 'Mateo 1:21-23', 'Juan 1:14', 'Romanos 15:13', 'Hebreos 10:23'] },

  /* newest first. video: link to the sermon on YouTube. pdf: a file in the sermons folder, one for each language */
  /* such as:  { title: { es: 'Título', en: 'Title' }, about: { es: 'Juan 3:16', en: 'John 3:16' }, video: 'https://youtu.be/...', pdf: { es: 'sermons/titulo.pdf', en: 'sermons/title.pdf' } } */
  sermons: [],
  /* such as:  { title: { es: 'Vigilia', en: 'Prayer night' }, about: { es: '5 de marzo, 7:00 PM', en: 'March 5, 7:00 PM' }, picture: 'img/vigilia.webp' } */
  events: [],
  /* the store: one line for each product, in the order they come by. Take a line out and the product is gone. id: which 3D product it is, so leave that as it is.
     link: the page where that product is sold. Without one, and without shop above, its button writes an email to the church. These twelve are examples until the church decides what to sell */
  goods: [
    { id: 'tee', title: { es: 'Camiseta', en: 'T-shirt' }, link: '',
      about: { es: 'Algodón suave, con el nombre de la iglesia al frente.', en: 'Soft cotton, with the church’s name on the front.' } },
    { id: 'crew', title: { es: 'Sudadera', en: 'Sweatshirt' }, link: '',
      about: { es: 'Gruesa y abrigadora, con un logo pequeño bordado en el pecho.', en: 'Thick and warm, with a small logo stitched on the chest.' } },
    { id: 'cap', title: { es: 'Gorra', en: 'Cap' }, link: '',
      about: { es: 'Visera curva y logo bordado. Se ajusta por detrás.', en: 'Curved brim and a stitched logo. Adjusts at the back.' } },
    { id: 'beanie', title: { es: 'Gorro tejido', en: 'Beanie' }, link: '',
      about: { es: 'Tejido, con una etiqueta de la iglesia. Para los días fríos.', en: 'Knitted, with a church label. For cold days.' } },
    { id: 'tumbler', title: { es: 'Termo', en: 'Tumbler' }, link: '',
      about: { es: 'Acero, con el logo de la iglesia. Para café, té o agua.', en: 'Steel, with the church’s logo. For coffee, tea or water.' } },
    { id: 'mug', title: { es: 'Taza', en: 'Mug' }, link: '',
      about: { es: 'Cerámica, con el logo de la iglesia a todo color.', en: 'Ceramic, with the church’s logo in full color.' } },
    { id: 'coffee', title: { es: 'Café', en: 'Coffee' }, link: '',
      about: { es: 'Mezcla de la iglesia, para la casa o para regalar.', en: 'A church blend, for home or as a gift.' } },
    { id: 'tote', title: { es: 'Bolsa de tela', en: 'Tote bag' }, link: '',
      about: { es: 'Lona gruesa. Caben la Biblia, el cuaderno y las compras.', en: 'Heavy canvas. Room for your Bible, a notebook and groceries.' } },
    { id: 'journal', title: { es: 'Cuaderno', en: 'Journal' }, link: '',
      about: { es: 'Para tus notas de la prédica, con bolígrafo.', en: 'For your sermon notes, with a pen.' } },
    { id: 'stickers', title: { es: 'Calcomanías', en: 'Stickers' }, link: '',
      about: { es: 'Cuatro diseños para tu termo, tu laptop o tu carro.', en: 'Four designs for your tumbler, your laptop or your car.' } },
    { id: 'keychain', title: { es: 'Llavero', en: 'Keychain' }, link: '',
      about: { es: 'Metal dorado y esmalte azul, con el logo.', en: 'Gold-colored metal and blue enamel, with the logo.' } },
    { id: 'ornament', title: { es: 'Adorno de Navidad', en: 'Christmas ornament' }, link: '',
      about: { es: 'Una esfera para el árbol, con el logo en dorado.', en: 'A ball for the tree, with the logo in gold.' } }
  ]
};
