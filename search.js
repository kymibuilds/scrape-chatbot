import { ChromaClient } from 'chromadb';
import OpenAI from 'openai';
import 'dotenv/config';

const client = new OpenAI();
const chromaClient = new ChromaClient({
    host: "localhost",
    port: 8000,
    ssl: false,
    version: "v2",
    embeddingFunction: null
});

async function search(query) {
    console.log(`🔍 Searching for: "${query}"\n`);

    // Generate embedding for the query
    const embedding = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: query,
        encoding_format: "float"
    });

    // Get collection
    const collection = await chromaClient.getCollection({
        name: "WEB_SCRAPED_DATA_COLLECTION_1"
    });

    // Query with correct parameter names
    const results = await collection.query({
        queryEmbeddings: [embedding.data[0].embedding],  // Note: queryEmbeddings (camelCase)
        nResults: 3
    });

    console.log('📄 Top Results:\n');
    
    results.ids[0].forEach((id, i) => {
        console.log(`${i + 1}. 🔗 ${results.metadatas[0][i].url}`);
        console.log(`   📊 Distance: ${results.distances[0][i].toFixed(4)}`);
        console.log(`   📝 ${results.documents[0][i].substring(0, 200)}...`);
        console.log('');
    });

    return results;
}

async function main() {
    await search("Who is Piyush Garg?");
    console.log('\n' + '='.repeat(80) + '\n');
    await search("What does Piyush teach?");
}

main();