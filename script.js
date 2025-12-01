import { ChromaClient } from "chromadb";

const client = new ChromaClient({
    host: "localhost",
    port: 8000,
    version: "v2",
    ssl: false,
});

await client.deleteCollection({ name: "WEB_SCRAPED_DATA_COLLECTION_1" });

console.log("Deleted old collection.");
