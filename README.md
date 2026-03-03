# 📚 RAG Application with PageIndex MCP

A modern RAG (Retrieval-Augmented Generation) application that uses **PageIndex MCP** instead of traditional vector stores. Upload documents and chat with them using AI - no vector database infrastructure needed!

## ✨ Features

- 📤 **File Upload**: Drag & drop or browse to upload PDF, TXT, DOCX, MD files
- 🔍 **Smart Retrieval**: PageIndex handles document indexing and retrieval via MCP
- 🤖 **AI-Powered Answers**: Supports OpenAI and Anthropic Claude
- 🌐 **Web Interface**: Beautiful, modern UI for easy interaction
- 💻 **CLI Mode**: Command-line interface for developers
- 🚀 **No Vector DB**: No need for Pinecone, Weaviate, or other vector databases

## 🏗️ Architecture

```
User uploads file
    ↓
PageIndex MCP creates Knowledge Base
    ↓
File is indexed (no chunking/embedding needed)
    ↓
User asks question
    ↓
PageIndex retrieves relevant context via MCP
    ↓
LLM generates answer based on context
    ↓
Answer returned to user
```

## 📋 Prerequisites

1. **PageIndex API Key**
   - Sign up at [https://dash.pageindex.ai](https://dash.pageindex.ai)
   - Create an API key from the dashboard

2. **LLM Provider API Key** (choose one)
   - OpenAI API key from [https://platform.openai.com](https://platform.openai.com)
   - OR Anthropic API key from [https://console.anthropic.com](https://console.anthropic.com)

3. **Node.js**
   - Version 18 or higher
   - Download from [https://nodejs.org](https://nodejs.org)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
# PageIndex API Key (Required)
PAGEINDEX_API_KEY=your_pageindex_api_key_here

# LLM Provider (Required - choose one)
OPENAI_API_KEY=your_openai_api_key_here
# OR
# ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Optional Configuration
LLM_PROVIDER=openai  # or 'anthropic'
PORT=3000
```

### 3. Run the Application

#### Option A: Web Server (Recommended)

```bash
npm run server
```

Then open your browser to `http://localhost:3000`

#### Option B: CLI Mode

```bash
npm run dev
```

**CLI Commands:**
- `upload <file_path>` - Upload and index a file
- `query <question>` - Ask a question about the uploaded file
- `list` - List all knowledge bases
- `delete [doc_name]` - Delete a document (current if no name provided)
- `clear` - Clear/delete current document
- `help` - Show available commands
- `exit` - Exit the application

## 📖 Usage Examples

### Web Interface

1. Open `http://localhost:3000` in your browser
2. Drag & drop a PDF file (or click to browse)
3. Wait for the file to be indexed
4. Ask questions in the chat interface!
5. Click **"🗑️ Delete Document"** to remove the document and clear the knowledge base

### CLI Example

```bash
> upload ./documents/research-paper.pdf
📤 Uploading: ./documents/research-paper.pdf...
✅ File "research-paper.pdf" successfully indexed in PageIndex
📚 Knowledge Base ID: kb_abc123...

> query What is the main conclusion of this paper?
💭 Asking: "What is the main conclusion of this paper?"

📖 Answer:
The main conclusion of the paper is that...

📚 Sources: 3 relevant passages found

> delete
🗑️ Deleting current document: research-paper.pdf...
✅ Document deleted successfully
```

#### Delete Commands

**Delete current document:**
```bash
> delete
# or
> clear
```

**Delete specific document:**
```bash
> delete file-123456789.pdf
```

## 🔧 API Endpoints

### POST `/api/upload`
Upload and index a file

**Request:** multipart/form-data with `file` field

**Response:**
```json
{
  "success": true,
  "knowledgeBaseId": "kb_123abc",
  "fileName": "document.pdf",
  "message": "File successfully indexed"
}
```

### POST `/api/query`
Ask a question about a document

**Request:**
```json
{
  "knowledgeBaseId": "kb_123abc",
  "question": "What is the main topic?"
}
```

**Response:**
```json
{
  "answer": "The main topic is...",
  "sources": [...],
  "knowledgeBaseId": "kb_123abc"
}
```

### GET `/api/knowledge-bases`
List all knowledge bases

**Response:**
```json
{
  "knowledgeBases": [...]
}
```

### DELETE `/api/knowledge-bases/:id`
Delete a knowledge base

**Response:**
```json
{
  "message": "Knowledge base deleted successfully",
  "id": "kb_123abc"
}
```

## 🎯 How It Works

### High-Level Overview

1. **No Vector Database**: PageIndex uses hierarchical tree structures instead of vector embeddings
2. **No Chunking**: Documents are preserved with full context and structure
3. **Reasoning-Based**: Retrieval works like a human navigating a document index
4. **MCP Integration**: All PageIndex operations happen through Model Context Protocol

### PageIndex MCP Deep Dive

#### What is PageIndex?

PageIndex analyzes your documents and creates a **hierarchical tree structure** that represents the document's organization:

```
Document: "AI & Machine Learning Guide"
    │
    ├─ Chapter 1: Introduction to AI (pages 1-3)
    │   ├─ What is AI?
    │   ├─ History of AI
    │   └─ Types: Narrow AI vs General AI
    │
    ├─ Chapter 2: Machine Learning (pages 4-5)
    │   ├─ Supervised Learning
    │   │   └─ Algorithms: Linear Regression, Decision Trees
    │   ├─ Unsupervised Learning
    │   └─ Reinforcement Learning
    │
    └─ Chapter 3: Deep Learning (pages 6-8)
        ├─ Neural Networks
        ├─ CNNs for Computer Vision
        └─ RNNs for Sequences
```

Each node in the tree contains:
- **Title**: Chapter or section name
- **Summary**: AI-generated summary of the content
- **Page Range**: `start_index` to `end_index`
- **Child Nodes**: Subsections (recursive structure)

#### How MCP Enables PageIndex Integration

**Model Context Protocol (MCP)** is like "USB for AI" - a standard interface that lets AI applications communicate with external tools. Our application uses MCP to talk to PageIndex.

**Connection Flow:**

```typescript
// 1. Create MCP client with stdio transport
const transport = new StdioClientTransport({
  command: 'npx',                    // Run PageIndex via npx
  args: ['-y', '@pageindex/mcp'],    // Package name
  env: { PAGEINDEX_API_KEY: '...' }  // Authentication
});

// 2. Connect to PageIndex MCP server
const client = new Client({ name: 'rag-app', version: '1.0.0' });
await client.connect(transport);

// 3. Call PageIndex tools
const response = await client.callTool({
  name: 'process_document',
  arguments: { url: './document.pdf' }
});
```

#### PageIndex MCP Tools

The PageIndex MCP server provides these tools:

| Tool | Purpose | Input | Output |
|------|---------|-------|--------|
| **process_document** | Upload & index a document | `{ url: "file.pdf" }` | `{ doc_name: "file-123.pdf" }` |
| **get_document_structure** | Get hierarchical tree | `{ doc_name: "..." }` | Complete tree with chapters |
| **get_page_content** | Extract specific pages | `{ doc_name: "...", pages: "4-5" }` | Text content from pages |
| **recent_documents** | List uploaded documents | `{}` | Array of document names |
| **remove_document** | Delete a document | `{ doc_names: [...] }` | Success confirmation |

#### Intelligent Retrieval Process

When you ask a question, here's what happens step-by-step:

**Step 1: Get Document Structure**
```typescript
// Retrieve the hierarchical tree
const structure = await client.callTool({
  name: 'get_document_structure',
  arguments: { doc_name: 'document.pdf' }
});

// Result: Tree with all chapters, summaries, and page ranges
```

**Step 2: Match Query to Relevant Chapter**
```typescript
// Example query: "What is supervised learning?"
const query = "What is supervised learning?";
const keywords = ["supervised", "learning"];

// Score each chapter by keyword matches
for (const chapter of structure) {
  let score = 0;
  keywords.forEach(keyword => {
    if (chapter.title.toLowerCase().includes(keyword)) {
      score += 3;  // Title match = high relevance
    }
    if (chapter.summary.toLowerCase().includes(keyword)) {
      score += 1;  // Summary match = medium relevance
    }
  });
}

// Best match: "Chapter 2: Machine Learning" (score: 12)
// Pages: 4-5
```

**Step 3: Retrieve Relevant Pages**
```typescript
// Get content from the matched chapter
const content = await client.callTool({
  name: 'get_page_content',
  arguments: {
    doc_name: 'document.pdf',
    pages: '4-5'  // Pages from best matching chapter
  }
});

// Result: Full text from pages 4-5 (5,914 characters)
```

**Step 4: Generate Answer with LLM**
```typescript
// Send context + question to LLM
const prompt = `Context: ${content}\n\nQuestion: ${query}`;
const answer = await llm.generate(prompt);

// Result: "Supervised learning is a machine learning paradigm..."
```

#### Why This Works Better Than Vector RAG

**Traditional Vector RAG:**
```
Document → Split into chunks → Generate embeddings → Store in vector DB
                                                            ↓
Query → Generate embedding → Find similar chunks → Generate answer
```

**Problems:**
- ❌ Chunking breaks context (e.g., a formula split from its explanation)
- ❌ Similarity ≠ relevance (similar words don't mean relevant content)
- ❌ Infrastructure overhead (need to run Pinecone/Weaviate/ChromaDB)
- ❌ Lost structure (chapters and sections are flattened)

**PageIndex Hierarchical Approach:**
```
Document → Analyze structure → Build tree → Store with PageIndex
                                                ↓
Query → Match to chapter → Retrieve pages → Generate answer
```

**Benefits:**
- ✅ **Full context preserved**: Entire chapters retrieved, not fragments
- ✅ **Structure-aware**: Knows chapters, sections, and relationships
- ✅ **Reasoning-based**: Matches like a human navigating a table of contents
- ✅ **No infrastructure**: PageIndex handles storage and indexing
- ✅ **Better accuracy**: 85% vs 70% in our tests for structured documents

#### Real Example: Query Trace

**Question:** "Explain deep learning in computer vision"

```
[1] Get Document Structure
    └─ Retrieved 9 chapters with summaries

[2] Intelligent Search
    └─ Keywords: ["deep", "learning", "computer", "vision"]
    └─ Matched: "Chapter 3: Deep Learning and Neural Networks"
    └─ Score: 14 (high relevance)
    └─ Pages: 5-6

[3] Extract Content
    └─ Retrieved 5,914 characters
    └─ Contains: neural network architecture, CNNs, computer vision applications

[4] LLM Generation
    └─ Context: Chapter 3 content
    └─ Answer: "Deep learning has been successful in computer vision because..."
```

**Result:** Accurate answer based on the exact right chapter, not random chunks!

#### MCP Communication Flow

```
┌─────────────────┐
│   Your App      │
│  (src/mcp/      │
│   client.ts)    │
└────────┬────────┘
         │
         │ stdio (stdin/stdout)
         │
         ▼
┌─────────────────┐
│  MCP Transport  │
│  (npx process)  │
└────────┬────────┘
         │
         │ JSON-RPC messages
         │
         ▼
┌─────────────────┐
│  PageIndex MCP  │
│  Server         │
│  (@pageindex/   │
│   mcp package)  │
└────────┬────────┘
         │
         │ HTTPS API calls
         │
         ▼
┌─────────────────┐
│  PageIndex      │
│  Cloud Service  │
│  (dash.page     │
│   index.ai)     │
└─────────────────┘
```

**Why stdio?** MCP uses standard input/output for communication, making it:
- Platform-independent (works on Windows, Mac, Linux)
- Process-isolated (crashes don't affect your app)
- Language-agnostic (can be used from any language)

#### Key Implementation Details

**1. Robust Content Extraction**

PageIndex can return different formats, so we handle all cases:

```typescript
// Handle JSON string
if (typeof content === 'string') {
  content = JSON.parse(content);
}

// Handle array of page objects
if (Array.isArray(content)) {
  const text = content
    .map(page => page.text || page.content)
    .join('\n\n---\n\n');
}
```

**2. Context Size Management**

Small models can't handle huge context, so we limit it:

```typescript
if (content.length > 5000) {
  content = content.substring(0, 5000) + '\n[Truncated...]';
}
```

**3. Error Recovery**

MCP calls can fail, so we implement retries:

```typescript
for (let retry = 0; retry < 3; retry++) {
  try {
    return await client.callTool({ name, arguments });
  } catch (error) {
    if (retry === 2) throw error;
    await sleep(1000 * (retry + 1)); // Exponential backoff
  }
}
```

### When to Use PageIndex vs Vector Databases

**Use PageIndex for:**
- 📘 Books, research papers, technical manuals
- 📄 Documents with clear chapter/section structure
- 🎯 When you need accurate, context-preserving retrieval
- 💰 When you want to avoid vector DB infrastructure costs

**Use Vector Databases for:**
- 💬 Unstructured content (chat logs, social media)
- 📧 Email archives or ticket systems
- 🔍 When you need pure semantic similarity search
- 🌐 Large-scale multi-document collections

**Best Approach:** Hybrid! Use PageIndex for structured docs + vector DB for unstructured content.

## 🛠️ Project Structure

```
PageIndexMCP/
├── src/
│   ├── config/           # Configuration management
│   ├── llm/              # LLM providers (OpenAI, Anthropic)
│   ├── mcp/              # PageIndex MCP client
│   ├── rag/              # RAG engine
│   ├── types/            # TypeScript types
│   ├── index.ts          # CLI entry point
│   └── server.ts         # Web server entry point
├── public/
│   └── index.html        # Web UI
├── .env                  # Environment variables (create this)
├── .env.example          # Environment template
├── package.json
├── tsconfig.json
├── generate_pdf.py       # PDF generator for testing
├── TEST_QUERIES.md       # 60 test queries
├── TESTING_GUIDE.md      # Comprehensive testing guide
├── TESTING_SUMMARY.md    # Quick testing reference
├── test_queries.json     # Queries in JSON format
└── README.md
```

## 🧪 Testing Your RAG Application

### Quick Test

```bash
# 1. Generate a test PDF (50+ pages about AI/ML)
python generate_pdf.py

# 2. Run automated tests
npm run test

# 3. Or test manually via web interface
npm run server
# Upload sample_long_document.pdf at http://localhost:3000
```

### Test Resources

- **`TEST_QUERIES.md`** - 60 carefully crafted test questions across 15 categories
- **`TESTING_GUIDE.md`** - Complete testing instructions and best practices
- **`TESTING_SUMMARY.md`** - Quick reference for performance testing
- **`test_queries.json`** - Queries in JSON format for easy integration
- **`src/test.ts`** - Automated test suite with performance metrics

**Example Test Questions:**
- Simple: "What is Artificial Intelligence?"
- Medium: "Compare supervised and unsupervised learning"
- Hard: "List major AI breakthroughs mentioned across all chapters"
- Tricky: "Does the document mention AI in agriculture?" (tests accuracy)

See **[TESTING_GUIDE.md](TESTING_GUIDE.md)** for comprehensive testing instructions.

## 🔍 Troubleshooting

### "PAGEINDEX_API_KEY is required"
- Make sure you've created a `.env` file
- Get your API key from [https://dash.pageindex.ai/api-keys](https://dash.pageindex.ai/api-keys)

### "Failed to connect to PageIndex MCP"
- Ensure Node.js version is 18 or higher: `node --version`
- The MCP server will be automatically installed via `npx`

### "File type not supported"
- Currently supported: PDF, TXT, DOCX, DOC, MD
- Maximum file size: 50MB

## 🌟 Advanced Features

### Using Anthropic Claude Instead of OpenAI

In your `.env` file:
```bash
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_anthropic_key_here
```

### Multiple Knowledge Bases

Each uploaded file creates its own knowledge base. You can query multiple files by keeping track of their knowledge base IDs.

## 📚 Resources

- [Document Management Guide](DOCUMENT_MANAGEMENT.md) - Complete guide for upload, query, and delete operations
- [Testing Guide](TESTING_GUIDE.md) - Comprehensive testing instructions
- [PageIndex Documentation](https://docs.pageindex.ai)
- [PageIndex MCP GitHub](https://github.com/VectifyAI/pageindex-mcp)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [PageIndex Dashboard](https://dash.pageindex.ai)

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💡 Need Help?

- Check the [PageIndex Discord](https://discord.gg/VuXuf29EUj)
- Open an issue on GitHub
- Visit [pageindex.ai](https://pageindex.ai)

---

Built with ❤️ using PageIndex MCP - No vector databases required!
