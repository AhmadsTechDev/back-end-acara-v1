// Read-only diagnostic: no inserts, updates, deletes, or index creation.
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config({ quiet: true });

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  const userId = process.argv[2];
  if (userId && !ObjectId.isValid(userId)) throw new Error("Invalid user ID");
  const databaseName = process.env.DATABASE_NAME || "db-acara-v1";
  const client = new MongoClient(process.env.DATABASE_URL, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
  try {
    await client.connect();
    console.log(`Configured database: ${databaseName}; collection: users`);
    for (const name of new Set([databaseName, "db-acara"])) {
      const users = client.db(name).collection("users");
      const total = await users.countDocuments({});
      console.log(`${name}.users: ${total} documents`);
      if (userId) {
        const user = await users.findOne(
          { _id: new ObjectId(userId) },
          { projection: { _id: 1, isActive: 1 } },
        );
        console.log(`Requested user: ${user ? `found; isActive=${user.isActive}` : "not found"}`);
      }
    }
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  // Avoid printing connection strings or credentials from driver error objects.
  console.error(`Database check failed (${error.name || "Error"}). Check the URI, Atlas access list, and network connection.`);
  process.exitCode = 1;
});
