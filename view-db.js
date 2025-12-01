import { ChromaClient } from 'chromadb';

const chromaClient = new ChromaClient({
    host: "localhost",
    port: 8000,
    ssl: false,
    version: "v2"
});

async function viewDB() {
    try {
        // List all collections
        const collections = await chromaClient.listCollections();
        console.log('📚 Collections:', collections.map(c => c.name));

        // Get your specific collection
        const collection = await chromaClient.getCollection({
            name: "WEB_SCRAPED_DATA_COLLECTION_1"
        });

        // Get count
        const count = await collection.count();
        console.log(`\n📊 Total documents: ${count}`);

        // Peek at first 10
        const peek = await collection.peek({ limit: 10 });
        
        console.log(`\n🔍 Sample of ${peek.ids.length} documents:\n`);
        
        peek.ids.forEach((id, i) => {
            console.log(`${i + 1}. ID: ${id}`);
            console.log(`   URL: ${peek.metadatas[i].url}`);
            console.log(`   Chunk: ${peek.metadatas[i].chunkIndex}`);
            console.log(`   Text: ${peek.documents[i].substring(0, 100)}...`);
            console.log('');
        });

    } catch (error) {
        console.error('Error:', error.message);
    }
}

viewDB();