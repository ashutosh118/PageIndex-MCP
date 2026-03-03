import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { config } from '../config/index.js';

export class PageIndexMCPClient {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;

  async connect(): Promise<void> {
    try {
      // Create MCP client with stdio transport (for npx execution)
      this.transport = new StdioClientTransport({
        command: 'npx',
        args: ['-y', '@pageindex/mcp'],
        env: {
          ...process.env,
          PAGEINDEX_API_KEY: config.pageIndex.apiKey,
        },
      });

      this.client = new Client(
        {
          name: 'rag-pageindex-app',
          version: '1.0.0',
        },
        {
          capabilities: {},
        }
      );

      await this.client.connect(this.transport);
      console.log('✅ Connected to PageIndex MCP server');
      
      // List available tools immediately after connection
      try {
        const tools = await this.client.listTools();
        console.log('\n📋 Available PageIndex MCP tools:');
        tools.tools.forEach((tool: any) => {
          console.log(`  ✓ ${tool.name}`);
          if (tool.description) {
            console.log(`    ${tool.description}`);
          }
        });
        console.log('');
      } catch (error) {
        console.log('⚠️ Could not list tools:', error);
      }
    } catch (error) {
      console.error('❌ Failed to connect to PageIndex MCP:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      console.log('Disconnected from PageIndex MCP');
    }
  }

  async listTools(): Promise<any[]> {
    if (!this.client) {
      throw new Error('MCP client not connected');
    }

    try {
      const response = await this.client.listTools();
      console.log('📋 Available PageIndex MCP tools:');
      response.tools.forEach((tool: any) => {
        console.log(`  - ${tool.name}: ${tool.description || 'No description'}`);
      });
      return response.tools;
    } catch (error) {
      console.error('Failed to list tools:', error);
      return [];
    }
  }

  async callTool(toolName: string, args: any): Promise<any> {
    if (!this.client) {
      throw new Error('MCP client not connected');
    }

    const response = await this.client.callTool({
      name: toolName,
      arguments: args,
    });

    return response;
  }

  async addFile(filePath: string): Promise<string> {
    try {
      console.log(`📤 Processing document: ${filePath}`);
      
      // Use the actual PageIndex MCP tool: process_document
      const response = await this.callTool('process_document', { 
        url: filePath  // PageIndex accepts local file paths in the 'url' parameter
      });
      
      if (response && response.content && response.content[0]) {
        const resultText = response.content[0].text;
        console.log(`✅ Document processing initiated`);
        console.log(`📄 Response:`, resultText);
        
        // Parse the response to get doc_name
        try {
          const result = JSON.parse(resultText);
          return result.doc_name || result.docName || result.name || resultText;
        } catch {
          // If not JSON, return the text as-is (might be doc_name)
          return resultText;
        }
      }
      
      throw new Error('Invalid response from process_document tool');
    } catch (error) {
      console.error('Failed to process document:', error);
      throw error;
    }
  }
  
  private _toolsListed = false;

  async search(query: string, docName?: string): Promise<any> {
    try {
      if (!docName) {
        throw new Error('Document name is required for PageIndex search');
      }
      
      console.log(`🔍 Searching in document: ${docName}`);
      console.log(`📝 Query: "${query}"`);
      
      // STEP 1: Get document structure to find relevant sections
      console.log(`📊 Getting document structure...`);
      const structureResponse = await this.callTool('get_document_structure', {
        doc_name: docName
      });
      
      // Parse structure to find relevant pages
      let relevantPages: string = '1-3'; // Default fallback
      
      if (structureResponse?.content?.[0]?.text) {
        try {
          const structureData = typeof structureResponse.content[0].text === 'string' 
            ? JSON.parse(structureResponse.content[0].text)
            : structureResponse.content[0].text;
          
          if (structureData.structure && Array.isArray(structureData.structure)) {
            // Search through the hierarchical structure
            const queryLower = query.toLowerCase();
            let bestMatch: any = null;
            let bestScore = 0;
            
            // Search all nodes in the structure
            const searchNodes = (nodes: any[]) => {
              for (const node of nodes) {
                const titleLower = (node.title || '').toLowerCase();
                const summaryLower = (node.summary || '').toLowerCase();
                
                // Calculate relevance score
                let score = 0;
                const keywords = queryLower.split(/\s+/).filter(w => w.length > 3);
                
                keywords.forEach(keyword => {
                  if (titleLower.includes(keyword)) score += 3;
                  if (summaryLower.includes(keyword)) score += 1;
                });
                
                if (score > bestScore) {
                  bestScore = score;
                  bestMatch = node;
                }
                
                // Recursively search child nodes
                if (node.nodes && Array.isArray(node.nodes)) {
                  searchNodes(node.nodes);
                }
              }
            };
            
            searchNodes(structureData.structure);
            
            if (bestMatch && bestMatch.start_index && bestMatch.end_index) {
              relevantPages = `${bestMatch.start_index}-${bestMatch.end_index}`;
              console.log(`✅ Found relevant section: "${bestMatch.title}"`);
              console.log(`📄 Pages: ${relevantPages} (score: ${bestScore})`);
            } else {
              console.log(`⚠️  No specific match found, using default pages 1-3`);
            }
          }
        } catch (e) {
          console.log(`⚠️  Could not parse structure, using default pages 1-3`);
        }
      }
      
      // STEP 2: Get content from relevant pages
      console.log(`📄 Extracting content from pages ${relevantPages}...`);
      const contentResponse = await this.callTool('get_page_content', {
        doc_name: docName,
        pages: relevantPages,
        wait_for_completion: true
      });
      
      let content = '';
      if (contentResponse?.content?.[0]?.text) {
        let rawContent = contentResponse.content[0].text;
        
        // Check if it's already an array (PageIndex can return parsed or stringified)
        if (Array.isArray(rawContent)) {
          console.log(`✅ Received array directly with ${rawContent.length} items`);
        } else if (typeof rawContent === 'string') {
          // Try to parse as JSON string
          try {
            const parsed = JSON.parse(rawContent);
            if (parsed) {
              rawContent = parsed;
              console.log(`✅ Parsed JSON string`);
            }
          } catch (e) {
            // Not JSON, use as-is
            console.log(`📝 Using raw string content`);
          }
        }
        
        // Now extract text content
        if (Array.isArray(rawContent)) {
          // Array of page objects: [{page: 1, text: "..."}, ...]
          content = rawContent
            .map((p: any) => {
              if (typeof p === 'string') return p;
              if (p.text) return p.text;
              if (p.content) return p.content;
              return '';
            })
            .filter(t => t)
            .join('\n\n---\n\n');
          console.log(`✅ Extracted ${rawContent.length} pages, ${content.length} characters total`);
        } else if (typeof rawContent === 'object' && rawContent.pages) {
          // Object with pages array
          content = rawContent.pages.map((p: any) => p.text || p.content || '').join('\n\n---\n\n');
          console.log(`✅ Extracted from pages array, ${content.length} characters`);
        } else if (typeof rawContent === 'string') {
          // Plain string
          content = rawContent;
          console.log(`✅ Used raw string, ${content.length} characters`);
        } else if (typeof rawContent === 'object') {
          // Single object with text property
          content = rawContent.content || rawContent.text || '';
          if (!content) {
            console.log(`⚠️ Object has no text/content property, keys: ${Object.keys(rawContent).join(', ')}`);
            content = JSON.stringify(rawContent);
          }
          console.log(`✅ Extracted from object, ${content.length} characters`);
        }
        
        console.log(`📊 Final content length: ${content.length} characters`);
        
        // Limit to 5KB for small models (more reliable)
        if (content.length > 5000) {
          console.log(`⚠️ Truncating to 5000 chars for performance`);
          content = content.substring(0, 5000) + '\n\n[Content truncated for performance...]';
        }
      }
      
      return {
        content: [{ type: 'text', text: content || 'No content found' }]
      };
    } catch (error) {
      console.error('Search failed:', error);
      throw error;
    }
  }

  async listFiles(): Promise<any[]> {
    try {
      const response = await this.callTool('recent_documents', {});
      
      if (response?.content?.[0]?.text) {
        try {
          const result = JSON.parse(response.content[0].text);
          return result.documents || result.files || [result];
        } catch {
          return [response.content[0].text];
        }
      }
      
      return [];
    } catch (error) {
      console.error('Failed to list files:', error);
      return [];
    }
  }

  async deleteFile(docName: string): Promise<void> {
    try {
      await this.callTool('remove_document', {
        doc_names: [docName],
      });
      console.log(`✅ Deleted document: ${docName}`);
    } catch (error) {
      console.error('Failed to delete document:', error);
      throw error;
    }
  }

  // Legacy methods for compatibility
  async createKnowledgeBase(name: string): Promise<string> {
    console.log('Note: PageIndex MCP adds files directly without KB creation');
    return `file_${Date.now()}`;
  }

  async uploadFile(knowledgeBaseId: string, filePath: string): Promise<void> {
    await this.addFile(filePath);
  }

  async listKnowledgeBases(): Promise<any[]> {
    return await this.listFiles();
  }

  async deleteKnowledgeBase(knowledgeBaseId: string): Promise<void> {
    await this.deleteFile(knowledgeBaseId);
  }
}
