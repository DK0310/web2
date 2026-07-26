require('dotenv').config();
const connectDB = require('./db');
const Word = require('./models/Word');
const User = require('./models/User');
const QuizResult = require('./models/QuizResult');
const sampleWords = require('./data/starterWords'); // the same 100 words register() uses

// A demo account so the app has something to show straight after seeding.
const DEMO = { username: 'demo', password: 'demo1234' };

async function seed() {
  await connectDB();

  // Only reset the demo user and their data. Other accounts are left alone.
  const existing = await User.findOne({ username: DEMO.username });
  if (existing) {
    await Word.deleteMany({ owner: existing._id });
    await QuizResult.deleteMany({ owner: existing._id }); // old quiz history too
    await User.deleteOne({ _id: existing._id });
  }

  // The password gets hashed by the pre-save hook in the User model.
  const user = await User.create(DEMO);

  // Every sample word needs an owner, so add the demo user's id to each one.
  const owned = sampleWords.map((w) => ({ ...w, owner: user._id }));
  await Word.insertMany(owned);

  console.log(
    `Seeded ${owned.length} words for user "${DEMO.username}" (password: ${DEMO.password}).`
  );
  process.exit(0);
}

seed();
