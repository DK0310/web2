require('dotenv').config();
const connectDB = require('./db');
const Word = require('./models/Word');
const User = require('./models/User');
const QuizResult = require('./models/QuizResult');

// A ready-to-demo account that owns the sample words (handy for the video).
const DEMO = { username: 'demo', password: 'demo1234' };

// Sample trilingual vocabulary so the app has data to show in the demo/video.
// 100 words across 10 categories (10 each) → balanced Stats bars, plenty of quiz/
// flashcard variety. German nouns are capitalised (Katze, Hund, Wasser); verbs,
// adjectives, numbers and adverbs stay lowercase — proper German orthography.
const sampleWords = [
  // --- greetings & phrases ---
  { english: 'hello', french: 'bonjour', german: 'Hallo', category: 'greetings' },
  { english: 'goodbye', french: 'au revoir', german: 'auf Wiedersehen', category: 'greetings' },
  { english: 'thank you', french: 'merci', german: 'danke', category: 'greetings' },
  { english: 'please', french: 's’il vous plaît', german: 'bitte', category: 'greetings' },
  { english: 'yes', french: 'oui', german: 'ja', category: 'greetings' },
  { english: 'no', french: 'non', german: 'nein', category: 'greetings' },
  { english: 'sorry', french: 'pardon', german: 'Entschuldigung', category: 'greetings' },
  { english: 'good evening', french: 'bonsoir', german: 'guten Abend', category: 'greetings' },
  { english: 'good night', french: 'bonne nuit', german: 'gute Nacht', category: 'greetings' },
  { english: 'welcome', french: 'bienvenue', german: 'willkommen', category: 'greetings' },

  // --- numbers ---
  { english: 'one', french: 'un', german: 'eins', category: 'numbers' },
  { english: 'two', french: 'deux', german: 'zwei', category: 'numbers' },
  { english: 'three', french: 'trois', german: 'drei', category: 'numbers' },
  { english: 'four', french: 'quatre', german: 'vier', category: 'numbers' },
  { english: 'five', french: 'cinq', german: 'fünf', category: 'numbers' },
  { english: 'six', french: 'six', german: 'sechs', category: 'numbers' },
  { english: 'seven', french: 'sept', german: 'sieben', category: 'numbers' },
  { english: 'eight', french: 'huit', german: 'acht', category: 'numbers' },
  { english: 'nine', french: 'neuf', german: 'neun', category: 'numbers' },
  { english: 'ten', french: 'dix', german: 'zehn', category: 'numbers' },

  // --- colours ---
  { english: 'red', french: 'rouge', german: 'rot', category: 'colours' },
  { english: 'blue', french: 'bleu', german: 'blau', category: 'colours' },
  { english: 'green', french: 'vert', german: 'grün', category: 'colours' },
  { english: 'yellow', french: 'jaune', german: 'gelb', category: 'colours' },
  { english: 'black', french: 'noir', german: 'schwarz', category: 'colours' },
  { english: 'white', french: 'blanc', german: 'weiß', category: 'colours' },
  { english: 'orange', french: 'orange', german: 'orange', category: 'colours' },
  { english: 'purple', french: 'violet', german: 'lila', category: 'colours' },
  { english: 'brown', french: 'marron', german: 'braun', category: 'colours' },
  { english: 'pink', french: 'rose', german: 'rosa', category: 'colours' },

  // --- animals ---
  { english: 'cat', french: 'chat', german: 'Katze', category: 'animals' },
  { english: 'dog', french: 'chien', german: 'Hund', category: 'animals' },
  { english: 'bird', french: 'oiseau', german: 'Vogel', category: 'animals' },
  { english: 'horse', french: 'cheval', german: 'Pferd', category: 'animals' },
  { english: 'fish', french: 'poisson', german: 'Fisch', category: 'animals' },
  { english: 'cow', french: 'vache', german: 'Kuh', category: 'animals' },
  { english: 'sheep', french: 'mouton', german: 'Schaf', category: 'animals' },
  { english: 'pig', french: 'cochon', german: 'Schwein', category: 'animals' },
  { english: 'mouse', french: 'souris', german: 'Maus', category: 'animals' },
  { english: 'rabbit', french: 'lapin', german: 'Kaninchen', category: 'animals' },

  // --- food & drink ---
  { english: 'apple', french: 'pomme', german: 'Apfel', category: 'food' },
  { english: 'bread', french: 'pain', german: 'Brot', category: 'food' },
  { english: 'water', french: 'eau', german: 'Wasser', category: 'food' },
  { english: 'cheese', french: 'fromage', german: 'Käse', category: 'food' },
  { english: 'milk', french: 'lait', german: 'Milch', category: 'food' },
  { english: 'egg', french: 'œuf', german: 'Ei', category: 'food' },
  { english: 'meat', french: 'viande', german: 'Fleisch', category: 'food' },
  { english: 'rice', french: 'riz', german: 'Reis', category: 'food' },
  { english: 'coffee', french: 'café', german: 'Kaffee', category: 'food' },
  { english: 'sugar', french: 'sucre', german: 'Zucker', category: 'food' },

  // --- family ---
  { english: 'mother', french: 'mère', german: 'Mutter', category: 'family' },
  { english: 'father', french: 'père', german: 'Vater', category: 'family' },
  { english: 'brother', french: 'frère', german: 'Bruder', category: 'family' },
  { english: 'sister', french: 'sœur', german: 'Schwester', category: 'family' },
  { english: 'son', french: 'fils', german: 'Sohn', category: 'family' },
  { english: 'daughter', french: 'fille', german: 'Tochter', category: 'family' },
  { english: 'grandmother', french: 'grand-mère', german: 'Großmutter', category: 'family' },
  { english: 'grandfather', french: 'grand-père', german: 'Großvater', category: 'family' },
  { english: 'child', french: 'enfant', german: 'Kind', category: 'family' },
  { english: 'family', french: 'famille', german: 'Familie', category: 'family' },

  // --- body ---
  { english: 'head', french: 'tête', german: 'Kopf', category: 'body' },
  { english: 'hand', french: 'main', german: 'Hand', category: 'body' },
  { english: 'foot', french: 'pied', german: 'Fuß', category: 'body' },
  { english: 'eye', french: 'œil', german: 'Auge', category: 'body' },
  { english: 'ear', french: 'oreille', german: 'Ohr', category: 'body' },
  { english: 'nose', french: 'nez', german: 'Nase', category: 'body' },
  { english: 'mouth', french: 'bouche', german: 'Mund', category: 'body' },
  { english: 'arm', french: 'bras', german: 'Arm', category: 'body' },
  { english: 'leg', french: 'jambe', german: 'Bein', category: 'body' },
  { english: 'hair', french: 'cheveux', german: 'Haare', category: 'body' },

  // --- clothing ---
  { english: 'shirt', french: 'chemise', german: 'Hemd', category: 'clothing' },
  { english: 'trousers', french: 'pantalon', german: 'Hose', category: 'clothing' },
  { english: 'dress', french: 'robe', german: 'Kleid', category: 'clothing' },
  { english: 'shoe', french: 'chaussure', german: 'Schuh', category: 'clothing' },
  { english: 'hat', french: 'chapeau', german: 'Hut', category: 'clothing' },
  { english: 'coat', french: 'manteau', german: 'Mantel', category: 'clothing' },
  { english: 'sock', french: 'chaussette', german: 'Socke', category: 'clothing' },
  { english: 'skirt', french: 'jupe', german: 'Rock', category: 'clothing' },
  { english: 'jacket', french: 'veste', german: 'Jacke', category: 'clothing' },
  { english: 'glove', french: 'gant', german: 'Handschuh', category: 'clothing' },

  // --- common verbs (infinitives) ---
  { english: 'to eat', french: 'manger', german: 'essen', category: 'verbs' },
  { english: 'to drink', french: 'boire', german: 'trinken', category: 'verbs' },
  { english: 'to go', french: 'aller', german: 'gehen', category: 'verbs' },
  { english: 'to come', french: 'venir', german: 'kommen', category: 'verbs' },
  { english: 'to see', french: 'voir', german: 'sehen', category: 'verbs' },
  { english: 'to speak', french: 'parler', german: 'sprechen', category: 'verbs' },
  { english: 'to read', french: 'lire', german: 'lesen', category: 'verbs' },
  { english: 'to write', french: 'écrire', german: 'schreiben', category: 'verbs' },
  { english: 'to sleep', french: 'dormir', german: 'schlafen', category: 'verbs' },
  { english: 'to work', french: 'travailler', german: 'arbeiten', category: 'verbs' },

  // --- time (days & when) ---
  { english: 'Monday', french: 'lundi', german: 'Montag', category: 'time' },
  { english: 'Tuesday', french: 'mardi', german: 'Dienstag', category: 'time' },
  { english: 'Wednesday', french: 'mercredi', german: 'Mittwoch', category: 'time' },
  { english: 'Thursday', french: 'jeudi', german: 'Donnerstag', category: 'time' },
  { english: 'Friday', french: 'vendredi', german: 'Freitag', category: 'time' },
  { english: 'Saturday', french: 'samedi', german: 'Samstag', category: 'time' },
  { english: 'Sunday', french: 'dimanche', german: 'Sonntag', category: 'time' },
  { english: 'today', french: 'aujourd’hui', german: 'heute', category: 'time' },
  { english: 'tomorrow', french: 'demain', german: 'morgen', category: 'time' },
  { english: 'yesterday', french: 'hier', german: 'gestern', category: 'time' },
];

async function seed() {
  await connectDB();

  // Reset only the demo user + their words (leave any real accounts untouched).
  const existing = await User.findOne({ username: DEMO.username });
  if (existing) {
    await Word.deleteMany({ owner: existing._id });
    await QuizResult.deleteMany({ owner: existing._id }); // clear past quiz history too
    await User.deleteOne({ _id: existing._id });
  }

  // Create the demo user (the model's pre-save hook hashes the password).
  const user = await User.create(DEMO);

  // Attach every sample word to the demo user.
  const owned = sampleWords.map((w) => ({ ...w, owner: user._id }));
  await Word.insertMany(owned);

  console.log(
    `Seeded ${owned.length} words for user "${DEMO.username}" (password: ${DEMO.password}).`
  );
  process.exit(0);
}

seed();
