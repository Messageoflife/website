/* The verses of the children's game, the shortest first: what the voice says part by part, and the picture of each part. The file voice/<id>-<language>.mp3 holds the parts one after the
   other, then the place where the verse is written, then "Amen". cue says where each one starts and ends, in seconds. To use the voice of a person, replace the mp3 and its times. */
const KIDS = [
  { id: "gen1", r: ["Génesis 1:1", "Genesis 1:1"],
    es: ["En el principio crió Dios los cielos", "y la tierra."], en: ["In the beginning God created the heaven", "and the earth."],
    pic: { es: ["sky", "earth"], en: ["sky", "earth"] },
    cue: { es: [[0.0, 2.129], [2.429, 3.098], [3.397, 6.066], [6.366, 6.924]], en: [[0.0, 2.189], [2.489, 3.223], [3.522, 5.901], [6.201, 6.909]] } },
  { id: "ps23", r: ["Salmo 23:1", "Psalm 23:1"],
    es: ["Jehová es mi pastor;", "nada me faltará."], en: ["The LORD is my shepherd;", "I shall not want."],
    pic: { es: ["shepherd", "sheep"], en: ["shepherd", "sheep"] },
    cue: { es: [[0.0, 1.314], [1.614, 2.658], [2.958, 5.206], [5.506, 6.064]], en: [[0.0, 1.384], [1.684, 2.703], [3.002, 4.941], [5.241, 5.949]] } },
  { id: "1jn4", r: ["1 Juan 4:19", "1 John 4:19"],
    es: ["Nosotros le amamos á él,", "porque él nos amó primero."], en: ["We love him,", "because he first loved us."],
    pic: { es: ["heart", "cross"], en: ["heart", "cross"] },
    cue: { es: [[0.0, 1.439], [1.739, 3.183], [3.482, 7.021], [7.321, 7.879]], en: [[0.0, 0.849], [1.149, 2.487], [2.788, 5.386], [5.686, 6.394]] } },
  { id: "jn10", r: ["Juan 10:11", "John 10:11"],
    es: ["Yo soy el buen pastor:", "el buen pastor su vida da", "por las ovejas."], en: ["I am the good shepherd:", "the good shepherd giveth his life", "for the sheep."],
    pic: { es: ["shepherd", "heart", "sheep"], en: ["shepherd", "heart", "sheep"] },
    cue: { es: [[0.0, 1.189], [1.489, 3.118], [3.418, 4.292], [4.592, 7.11], [7.41, 7.968]], en: [[0.0, 1.259], [1.559, 3.118], [3.418, 4.082], [4.382, 6.63], [6.93, 7.638]] } },
  { id: "ps119", r: ["Salmo 119:105", "Psalm 119:105"],
    es: ["Lámpara es", "á mis pies", "tu palabra,", "y lumbrera á mi camino."], en: ["Thy word", "is a lamp", "unto my feet,", "and a light unto my path."],
    pic: { es: ["lamp", "feet", "book", "path"], en: ["book", "lamp", "feet", "path"] },
    cue: { es: [[0.0, 0.799], [1.099, 1.783], [2.083, 2.728], [3.027, 4.236], [4.536, 7.644], [7.944, 8.502]], en: [[0.0, 0.654], [0.954, 1.633], [1.933, 2.757], [3.058, 4.321], [4.621, 7.819], [8.119, 8.828]] } },
];
