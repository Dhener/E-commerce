// Rewrites product image URLs saved as http://localhost:<port>/images/... to the deployed API base URL.
// Usage (from backend/, with MONGODB_URI set in .env or the environment):
//   node scripts/fix-image-urls.js https://your-api.onrender.com
require("dotenv").config();
const mongoose = require("mongoose");

const newBase = (process.argv[2] || "").replace(/\/$/, "");
if (!process.env.MONGODB_URI || !newBase) {
  console.error("Usage: node scripts/fix-image-urls.js <https://api-base-url>  (MONGODB_URI must be set)");
  process.exit(1);
}

const localPrefix = /^http:\/\/localhost:\d+/;

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const products = mongoose.connection.collection("products");
  const docs = await products.find({ image: localPrefix }).toArray();
  for (const doc of docs) {
    const image = doc.image.replace(localPrefix, newBase);
    await products.updateOne({ _id: doc._id }, { $set: { image } });
    console.log(`${doc.id} ${doc.name}: ${image}`);
  }
  console.log(`Updated ${docs.length} product image URL(s)`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
