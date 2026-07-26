// The words every new account starts with, so nobody logs in to an empty app.
// There are 100 of them, 10 in each category, which gives the Stats page even
// looking bars and the quiz plenty to choose from.
// Japanese is written in romaji with the long vowels spelled out, so "kyuu" and
// "arigatou" rather than kyū and arigatō. That way every word can be typed on a
// normal keyboard and found by the search box.
// Both seed.js and the register controller read this one file, so the two can
// never end up with different word lists.
module.exports = [
  // --- greetings & phrases ---
  { english: 'hello', french: 'bonjour', japanese: 'konnichiwa', category: 'greetings' },
  { english: 'goodbye', french: 'au revoir', japanese: 'sayounara', category: 'greetings' },
  { english: 'thank you', french: 'merci', japanese: 'arigatou', category: 'greetings' },
  { english: 'please', french: 's’il vous plaît', japanese: 'onegaishimasu', category: 'greetings' },
  { english: 'yes', french: 'oui', japanese: 'hai', category: 'greetings' },
  { english: 'no', french: 'non', japanese: 'iie', category: 'greetings' },
  { english: 'sorry', french: 'pardon', japanese: 'gomennasai', category: 'greetings' },
  { english: 'good evening', french: 'bonsoir', japanese: 'konbanwa', category: 'greetings' },
  { english: 'good night', french: 'bonne nuit', japanese: 'oyasuminasai', category: 'greetings' },
  { english: 'welcome', french: 'bienvenue', japanese: 'youkoso', category: 'greetings' },

  // --- numbers ---
  { english: 'one', french: 'un', japanese: 'ichi', category: 'numbers' },
  { english: 'two', french: 'deux', japanese: 'ni', category: 'numbers' },
  { english: 'three', french: 'trois', japanese: 'san', category: 'numbers' },
  { english: 'four', french: 'quatre', japanese: 'yon', category: 'numbers' },
  { english: 'five', french: 'cinq', japanese: 'go', category: 'numbers' },
  { english: 'six', french: 'six', japanese: 'roku', category: 'numbers' },
  { english: 'seven', french: 'sept', japanese: 'nana', category: 'numbers' },
  { english: 'eight', french: 'huit', japanese: 'hachi', category: 'numbers' },
  { english: 'nine', french: 'neuf', japanese: 'kyuu', category: 'numbers' },
  { english: 'ten', french: 'dix', japanese: 'juu', category: 'numbers' },

  // --- colours (noun forms, to match the French nouns) ---
  { english: 'red', french: 'rouge', japanese: 'aka', category: 'colours' },
  { english: 'blue', french: 'bleu', japanese: 'ao', category: 'colours' },
  { english: 'green', french: 'vert', japanese: 'midori', category: 'colours' },
  { english: 'yellow', french: 'jaune', japanese: 'kiiro', category: 'colours' },
  { english: 'black', french: 'noir', japanese: 'kuro', category: 'colours' },
  { english: 'white', french: 'blanc', japanese: 'shiro', category: 'colours' },
  { english: 'orange', french: 'orange', japanese: 'orenji', category: 'colours' },
  { english: 'purple', french: 'violet', japanese: 'murasaki', category: 'colours' },
  { english: 'brown', french: 'marron', japanese: 'chairo', category: 'colours' },
  { english: 'pink', french: 'rose', japanese: 'pinku', category: 'colours' },

  // --- animals ---
  { english: 'cat', french: 'chat', japanese: 'neko', category: 'animals' },
  { english: 'dog', french: 'chien', japanese: 'inu', category: 'animals' },
  { english: 'bird', french: 'oiseau', japanese: 'tori', category: 'animals' },
  { english: 'horse', french: 'cheval', japanese: 'uma', category: 'animals' },
  { english: 'fish', french: 'poisson', japanese: 'sakana', category: 'animals' },
  { english: 'cow', french: 'vache', japanese: 'ushi', category: 'animals' },
  { english: 'sheep', french: 'mouton', japanese: 'hitsuji', category: 'animals' },
  { english: 'pig', french: 'cochon', japanese: 'buta', category: 'animals' },
  { english: 'mouse', french: 'souris', japanese: 'nezumi', category: 'animals' },
  { english: 'rabbit', french: 'lapin', japanese: 'usagi', category: 'animals' },

  // --- food & drink ---
  { english: 'apple', french: 'pomme', japanese: 'ringo', category: 'food' },
  { english: 'bread', french: 'pain', japanese: 'pan', category: 'food' },
  { english: 'water', french: 'eau', japanese: 'mizu', category: 'food' },
  { english: 'cheese', french: 'fromage', japanese: 'chiizu', category: 'food' },
  { english: 'milk', french: 'lait', japanese: 'gyuunyuu', category: 'food' },
  { english: 'egg', french: 'œuf', japanese: 'tamago', category: 'food' },
  { english: 'meat', french: 'viande', japanese: 'niku', category: 'food' },
  { english: 'rice', french: 'riz', japanese: 'gohan', category: 'food' },
  { english: 'coffee', french: 'café', japanese: 'koohii', category: 'food' },
  { english: 'sugar', french: 'sucre', japanese: 'satou', category: 'food' },

  // --- family (polite forms, used consistently) ---
  { english: 'mother', french: 'mère', japanese: 'okaasan', category: 'family' },
  { english: 'father', french: 'père', japanese: 'otousan', category: 'family' },
  { english: 'brother', french: 'frère', japanese: 'oniisan', category: 'family' },
  { english: 'sister', french: 'sœur', japanese: 'oneesan', category: 'family' },
  { english: 'son', french: 'fils', japanese: 'musuko', category: 'family' },
  { english: 'daughter', french: 'fille', japanese: 'musume', category: 'family' },
  { english: 'grandmother', french: 'grand-mère', japanese: 'obaasan', category: 'family' },
  { english: 'grandfather', french: 'grand-père', japanese: 'ojiisan', category: 'family' },
  { english: 'child', french: 'enfant', japanese: 'kodomo', category: 'family' },
  { english: 'family', french: 'famille', japanese: 'kazoku', category: 'family' },

  // --- body ---
  { english: 'head', french: 'tête', japanese: 'atama', category: 'body' },
  { english: 'hand', french: 'main', japanese: 'te', category: 'body' },
  { english: 'finger', french: 'doigt', japanese: 'yubi', category: 'body' },
  { english: 'eye', french: 'œil', japanese: 'me', category: 'body' },
  { english: 'ear', french: 'oreille', japanese: 'mimi', category: 'body' },
  { english: 'nose', french: 'nez', japanese: 'hana', category: 'body' },
  { english: 'mouth', french: 'bouche', japanese: 'kuchi', category: 'body' },
  { english: 'arm', french: 'bras', japanese: 'ude', category: 'body' },
  { english: 'leg', french: 'jambe', japanese: 'ashi', category: 'body' },
  { english: 'hair', french: 'cheveux', japanese: 'kami', category: 'body' },

  // --- clothing ---
  { english: 'shirt', french: 'chemise', japanese: 'shatsu', category: 'clothing' },
  { english: 'trousers', french: 'pantalon', japanese: 'zubon', category: 'clothing' },
  { english: 'dress', french: 'robe', japanese: 'doresu', category: 'clothing' },
  { english: 'shoe', french: 'chaussure', japanese: 'kutsu', category: 'clothing' },
  { english: 'hat', french: 'chapeau', japanese: 'boushi', category: 'clothing' },
  { english: 'coat', french: 'manteau', japanese: 'kooto', category: 'clothing' },
  { english: 'sock', french: 'chaussette', japanese: 'kutsushita', category: 'clothing' },
  { english: 'skirt', french: 'jupe', japanese: 'sukaato', category: 'clothing' },
  { english: 'jacket', french: 'veste', japanese: 'jaketto', category: 'clothing' },
  { english: 'glove', french: 'gant', japanese: 'tebukuro', category: 'clothing' },

  // --- common verbs (dictionary form, like the French infinitives) ---
  { english: 'to eat', french: 'manger', japanese: 'taberu', category: 'verbs' },
  { english: 'to drink', french: 'boire', japanese: 'nomu', category: 'verbs' },
  { english: 'to go', french: 'aller', japanese: 'iku', category: 'verbs' },
  { english: 'to come', french: 'venir', japanese: 'kuru', category: 'verbs' },
  { english: 'to see', french: 'voir', japanese: 'miru', category: 'verbs' },
  { english: 'to speak', french: 'parler', japanese: 'hanasu', category: 'verbs' },
  { english: 'to read', french: 'lire', japanese: 'yomu', category: 'verbs' },
  { english: 'to write', french: 'écrire', japanese: 'kaku', category: 'verbs' },
  { english: 'to sleep', french: 'dormir', japanese: 'neru', category: 'verbs' },
  { english: 'to work', french: 'travailler', japanese: 'hataraku', category: 'verbs' },

  // --- time (days & when) ---
  { english: 'Monday', french: 'lundi', japanese: 'getsuyoubi', category: 'time' },
  { english: 'Tuesday', french: 'mardi', japanese: 'kayoubi', category: 'time' },
  { english: 'Wednesday', french: 'mercredi', japanese: 'suiyoubi', category: 'time' },
  { english: 'Thursday', french: 'jeudi', japanese: 'mokuyoubi', category: 'time' },
  { english: 'Friday', french: 'vendredi', japanese: 'kinyoubi', category: 'time' },
  { english: 'Saturday', french: 'samedi', japanese: 'doyoubi', category: 'time' },
  { english: 'Sunday', french: 'dimanche', japanese: 'nichiyoubi', category: 'time' },
  { english: 'today', french: 'aujourd’hui', japanese: 'kyou', category: 'time' },
  { english: 'tomorrow', french: 'demain', japanese: 'ashita', category: 'time' },
  { english: 'yesterday', french: 'hier', japanese: 'kinou', category: 'time' },
];
