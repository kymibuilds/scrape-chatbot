export default {
    MAX_DEPTH: 2,
    MAX_CHARS: 4000,
    COLLECTION_NAME: "WEB_SCRAPED_DATA_COLLECTION_1",
    CRAWL_DELAY: 1000,
    REQUEST_TIMEOUT: 10000,
    CHROMA_HOST: process.env.CHROMA_HOST || "localhost",
    CHROMA_PORT: parseInt(process.env.CHROMA_PORT) || 8000
};