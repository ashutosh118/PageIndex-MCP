# PageIndex MCP Tools Reference

This document describes the actual tools provided by PageIndex MCP server.

## Available Tools

### 1. `process_document`
**Purpose:** Upload and process PDF documents from URLs or local files.

**Parameters:**
- `url` (string, required): URL to a PDF document or local file path

**Returns:** Document name (doc_name) for use in other operations

**Processing Time:** Typically 0-3 minutes (estimate: 2 seconds per page)

**Features:**
- OCR processing
- Hierarchical content extraction
- Intelligent document analysis
- Supports files up to 100MB

---

### 2. `recent_documents`
**Purpose:** List your recent document uploads with processing status.

**Parameters:** None

**Returns:** Up to 5 most recent documents with status and suggestions

---

### 3. `find_relevant_documents`
**Purpose:** Find documents by filtering on document names and descriptions (metadata only).

**Parameters:**
- `name_or_description_filter` (string): Filter documents by name or description
- `folder_id` (optional)
- `cursor` (string, optional): Pagination cursor
- `limit` (number, optional): Number of documents per page (1-20, default 10)

**Note:** This searches document metadata, NOT content. To search within content, use `get_document_structure()` and `get_page_content()`.

---

### 4. `get_document`
**Purpose:** Get detailed information about a specific document by name.

**Parameters:**
- `doc_name` (string, required): Document name from recent_documents()
- `wait_for_completion` (boolean, optional): Wait up to 3 minutes if still processing

**Returns:** Document status, metadata, and next-step suggestions

---

### 5. `get_document_structure`
**Purpose:** Extract the hierarchical structure of a completed document.

**Parameters:**
- `doc_name` (string, required): Document name
- `part` (number, optional): Part number for pagination (1-based, default 1)
- `wait_for_completion` (boolean, optional): Wait up to 3 minutes if still processing

**Returns:** Structured outline with headers, sections, and page references

**Best Practice:** REQUIRED for documents over 20 pages - use this first before extracting content.

---

### 6. `get_page_content`
**Purpose:** Extract specific page content from processed documents.

**Parameters:**
- `doc_name` (string, required): Document name
- `pages` (string, required): Page specification
  - Single page: `"5"`
  - Multiple pages: `"1,5,10"`
  - Range: `"3-7"`
  - Complex: `"1-3,7,9-12"`
- `wait_for_completion` (boolean, optional): Wait up to 3 minutes if still processing

**Returns:** Structured text content with image paths

**Best Practice:** Use `get_document_structure()` first to identify relevant sections, then extract only necessary pages.

---

### 7. `get_document_image`
**Purpose:** Retrieve an embedded image from a document.

**Parameters:**
- `image_path` (string, required): Image path from get_page_content()
  - Format: `<docName>/<imagePath>` (e.g., `MyDoc.pdf/figures/fig1.png`)

**Returns:** 
- `image_base64`: Base64-encoded image data
- `content_type`: MIME type for rendering

---

### 8. `remove_document`
**Purpose:** Permanently delete documents and all associated data.

**Parameters:**
- `doc_names` (array of strings, required): Array of document names to delete (max 10 per batch)

**Returns:** Detailed success/failure status for each document

**WARNING:** This action is irreversible!

---

## Implementation Notes

### Our RAG App Usage

1. **Upload Flow:**
   - User uploads PDF → `process_document(url: filePath)`
   - Returns `doc_name` → stored as `knowledgeBaseId`

2. **Query Flow:**
   - User asks question → `get_document_structure(doc_name)` 
   - Extract relevant sections → `get_page_content(doc_name, pages)`
   - Pass content to LLM → Generate answer

3. **List Documents:**
   - `recent_documents()` → returns list of uploaded documents

4. **Delete Document:**
   - `remove_document(doc_names: [docName])`

### Key Differences from Initial Design

- ❌ No `add_file` or `search` tools
- ❌ No knowledge base creation step
- ✅ Direct document processing with `process_document`
- ✅ Structure-based retrieval with `get_document_structure` + `get_page_content`
- ✅ Document name is the identifier (not a separate KB ID)

---

## Testing

Run `.\run-test-tools.bat` to see all available tools and their schemas.
