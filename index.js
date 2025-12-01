import axios from 'axios';
import * as cheerio from 'cheerio';
import OpenAI from 'openai';
import 'dotenv/config';
import { ChromaClient } from 'chromadb';

//
// ─────────────────────────────────────────────
//  OPENAI + CHROMA CLIENT SETUP
// ─────────────────────────────────────────────
//

const client = new OpenAI();

const chromaClient = new ChromaClient({
    host: "localhost",
    port: 8000,
    ssl: false,
    version: "v2",
    embeddingFunction: null         // disable default embedder
});

await chromaClient.heartbeat();

//
// ─────────────────────────────────────────────
//  CONSTANTS
// ─────────────────────────────────────────────
//

const WEB_COLLECTION = "WEB_SCRAPED_DATA_COLLECTION_1";
const visited = new Set();
const MAX_DEPTH = 2;                // prevent infinite crawling
const MAX_CHARS = 4000;             // safe chunk size

//
// ─────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────
//

function isAbsolute(url) {
    return url.startsWith("http://") || url.startsWith("https://");
}

function htmlToText(html) {
    const $ = cheerio.load(html);
    return $.text().replace(/\s+/g, " ").trim();
}

function chunkByChar(text, maxLen = MAX_CHARS) {
    const chunks = [];
    for (let i = 0; i < text.length; i += maxLen) {
        chunks.push(text.slice(i, i + maxLen));
    }
    return chunks;
}

//
// ─────────────────────────────────────────────
//  SCRAPER
// ─────────────────────────────────────────────
//

async function scrapeWebsite(url) {
    try {
        const { data } = await axios.get(url);
        const $ = cheerio.load(data);

        const headHtml = $("head").html() || "";
        const bodyHtml = $("body").html() || "";

        const origin = new URL(url).origin;
        const internalLinks = [];
        const externalLinks = [];

        $("a").each((_i, el) => {
            const href = $(el).attr("href");
            if (!href) return;

            if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:"))
                return;

            if (isAbsolute(href)) {
                new URL(href).origin === origin
                    ? internalLinks.push(href)
                    : externalLinks.push(href);
            } else {
                internalLinks.push(new URL(href, origin).href);
            }
        });

        return { headHtml, bodyHtml, internalLinks, externalLinks };
    } catch (error) {
        console.error(`Error scraping website ${url}:`, error.message);
        throw error;
    }
}

//
// ─────────────────────────────────────────────
//  EMBEDDING
// ─────────────────────────────────────────────
//

async function generateVectorEmbedding(text) {
    const result = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
        encoding_format: "float"
    });
    return result.data[0].embedding;
}

//
// ─────────────────────────────────────────────
//  CHROMA INGEST
// ─────────────────────────────────────────────
//

async function getCollection() {
    return await chromaClient.getOrCreateCollection({
        name: WEB_COLLECTION,
        embeddingFunction: null
    });
}

async function insertIntoDB(url, embedding, document, chunkIndex) {
    const collection = await getCollection();

    await collection.add({
        ids: [crypto.randomUUID()],
        metadatas: [{ url, chunkIndex }],
        embeddings: [embedding],
        documents: [document]
    });
}

//
// ─────────────────────────────────────────────
//  INGEST PIPELINE
// ─────────────────────────────────────────────
//

async function ingest(url, depth = 0) {
    if (depth > MAX_DEPTH) return;
    if (visited.has(url)) return;

    visited.add(url);
    console.log("Crawling:", url);

    const { headHtml, bodyHtml, internalLinks } = await scrapeWebsite(url);

    //
    // HEAD (convert to text → embed)
    //
    const headText = htmlToText(headHtml);
    if (headText.length > 0) {
        const headEmbedding = await generateVectorEmbedding(headText);
        await insertIntoDB(url, headEmbedding, headText, -1);
    }

    //
    // BODY (convert to text → chunk → embed each)
    //
    const bodyText = htmlToText(bodyHtml);
    const bodyChunks = chunkByChar(bodyText, MAX_CHARS);

    for (let i = 0; i < bodyChunks.length; i++) {
        const chunk = bodyChunks[i];
        if (!chunk.trim()) continue;

        const embedding = await generateVectorEmbedding(chunk);
        await insertIntoDB(url, embedding, chunk, i);
    }

    //
    // RECURSIVE CRAWL
    //
    for (const link of internalLinks) {
        await ingest(link, depth + 1);
    }
}

async function main() {
    await ingest("https://piyushgarg.dev");
}

main();
