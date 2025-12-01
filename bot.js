import { ChromaClient } from 'chromadb';
import OpenAI from 'openai';
import 'dotenv/config';
import readline from 'readline';

const client = new OpenAI();
const chromaClient = new ChromaClient({
    host: "localhost",
    port: 8000,
    ssl: false,
    version: "v2",
    embeddingFunction: null
});

// Search the knowledge base
async function searchKnowledgeBase(query) {
    const embedding = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: query,
        encoding_format: "float"
    });

    const collection = await chromaClient.getCollection({
        name: "WEB_SCRAPED_DATA_COLLECTION_1"
    });

    const results = await collection.query({
        queryEmbeddings: [embedding.data[0].embedding],
        nResults: 3  // Get top 3 most relevant chunks
    });

    // Combine the top results into context
    const context = results.documents[0]
        .map((doc, i) => `[Source: ${results.metadatas[0][i].url}]\n${doc}`)
        .join('\n\n---\n\n');

    return context;
}

// Chat with GPT using retrieved context
async function chat(userQuestion) {
    console.log('\n🔍 Searching knowledge base...');
    
    // Get relevant context from vector DB
    const context = await searchKnowledgeBase(userQuestion);
    
    console.log('💭 Generating response...\n');

    // Ask GPT with the context
    const completion = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: `You are a helpful assistant that answers questions about Piyush Garg based on the provided context. 
                
If the context contains relevant information, use it to answer the question accurately.
If the context doesn't contain enough information, say so politely.
Always be concise and friendly.`
            },
            {
                role: "user",
                content: `Context from the website:
${context}

Question: ${userQuestion}`
            }
        ],
        temperature: 0.7,
        max_tokens: 500
    });

    return completion.choices[0].message.content;
}

// Interactive chat loop
async function main() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    console.log('🤖 Chatbot ready! Ask me anything about Piyush Garg.');
    console.log('   (Type "exit" to quit)\n');

    const askQuestion = () => {
        rl.question('You: ', async (question) => {
            if (question.toLowerCase() === 'exit') {
                console.log('👋 Goodbye!');
                rl.close();
                return;
            }

            if (!question.trim()) {
                askQuestion();
                return;
            }

            try {
                const answer = await chat(question);
                console.log(`\n🤖 Bot: ${answer}\n`);
            } catch (error) {
                console.error('Error:', error.message);
            }

            askQuestion();
        });
    };

    askQuestion();
}

main();