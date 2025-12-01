# Website Chatbot with RAG

An AI-powered chatbot that uses Retrieval Augmented Generation (RAG) to answer questions about any website. Built with ChromaDB for vector storage and OpenAI for embeddings and chat completion.

## 🚀 Features

- **Web Scraping**: Automatically crawls and extracts content from websites
- **Vector Embeddings**: Uses OpenAI's `text-embedding-3-small` model
- **Semantic Search**: ChromaDB for efficient similarity search
- **AI Chatbot**: GPT-powered responses using retrieved context
- **Interactive CLI**: Easy-to-use command-line interface

## 📋 Prerequisites

- Node.js v18+ 
- ChromaDB running locally
- OpenAI API key

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/website-chatbot.git
cd website-chatbot
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Then edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=your_key_here
```

4. Start ChromaDB:
```bash
# Using Docker
docker run -p 8000:8000 chromadb/chroma

# Or using Python
pip install chromadb
chroma run --path ./chroma_data
```

## 📖 Usage

### 1. Ingest Website Data

Scrape a website and store embeddings in ChromaDB:

```bash
npm run ingest
```

By default, this scrapes `https://piyushgarg.dev`. To change the URL, edit `index.js`:

```javascript
await ingest("https://your-website.com");
```

### 2. View Database

Check what's stored in ChromaDB:

```bash
npm run view-db
```

### 3. Test Search

Test semantic search functionality:

```bash
npm run search
```

### 4. Start Chatbot

Launch the interactive chatbot:

```bash
npm run chat
```

Ask questions like:
- "Who is Piyush Garg?"
- "What does he teach?"
- "Tell me about his projects"

Type `exit` to quit.

## 🏗️ Project Structure

```
website-chatbot/
├── index.js          # Web scraper and data ingestion
├── search.js         # Test semantic search
├── chatbot.js        # Interactive chatbot
├── view-db.js        # View database contents
├── package.json      # Dependencies and scripts
├── .env.example      # Environment variables template
├── .gitignore        # Git ignore rules
└── README.md         # This file
```

## ⚙️ Configuration

### Crawling Parameters

Edit `index.js` to customize:

```javascript
const MAX_DEPTH = 2;        // Maximum crawl depth
const MAX_CHARS = 4000;     // Chunk size for embeddings
```

### Search Results

Edit `search.js` or `chatbot.js`:

```javascript
nResults: 3  // Number of results to retrieve
```

## 🔧 How It Works

1. **Scraping**: Crawls website using Axios and Cheerio
2. **Chunking**: Splits content into manageable chunks
3. **Embedding**: Generates vector embeddings with OpenAI
4. **Storage**: Stores in ChromaDB with metadata
5. **Retrieval**: Semantic search finds relevant chunks
6. **Generation**: GPT uses context to answer questions

## 📝 API Costs

- **Embeddings**: `text-embedding-3-small` (~$0.02 per 1M tokens)
- **Chat**: `gpt-4o-mini` (~$0.15 per 1M input tokens)

A typical website ingest costs < $0.10.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- [ChromaDB](https://www.trychroma.com/) - Vector database
- [OpenAI](https://openai.com/) - Embeddings and chat models
- [Cheerio](https://cheerio.js.org/) - Web scraping

## ⚠️ Limitations

- Only crawls internal links (same domain)
- Respects robots.txt by default
- Limited to text content (no images/videos)
- Max depth of 2 to prevent infinite loops

## 🐛 Troubleshooting

### ChromaDB warnings
The "No embedding function configuration" warnings are normal - you're providing embeddings manually.

### Rate limits
If you hit OpenAI rate limits, add delays between requests or reduce batch size.

### Memory issues
For large sites, reduce `MAX_CHARS` or `MAX_DEPTH`.

## 📧 Contact

Questions? Open an issue or reach out to [your email/twitter].

---

⭐ Star this repo if you find it helpful!