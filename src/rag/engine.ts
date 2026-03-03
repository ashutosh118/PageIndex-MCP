import { PageIndexMCPClient } from '../mcp/client.js';
import { LLMFactory } from '../llm/factory.js';
import { RAGResponse, FileUploadResult, LLMProvider } from '../types/index.js';
import path from 'path';

export class RAGEngine {
  private mcpClient: PageIndexMCPClient;
  private llmProvider: LLMProvider;

  constructor() {
    this.mcpClient = new PageIndexMCPClient();
    this.llmProvider = LLMFactory.createProvider();
  }

  async initialize(): Promise<void> {
    await this.mcpClient.connect();
    // List available tools for debugging
    await this.mcpClient.listTools();
    console.log('✅ RAG Engine initialized');
  }

  async cleanup(): Promise<void> {
    await this.mcpClient.disconnect();
  }

  async uploadAndIndex(filePath: string, fileName: string): Promise<FileUploadResult> {
    try {
      // Add file directly to PageIndex (no KB creation needed)
      const fileId = await this.mcpClient.addFile(filePath);

      return {
        success: true,
        knowledgeBaseId: fileId,
        fileName,
        message: `File "${fileName}" successfully indexed in PageIndex`,
      };
    } catch (error: any) {
      console.error('Upload and index failed:', error);
      return {
        success: false,
        knowledgeBaseId: '',
        fileName,
        message: `Failed to index file: ${error.message}`,
      };
    }
  }

  async query(knowledgeBaseId: string, question: string): Promise<RAGResponse> {
    try {
      // Step 1: Retrieve relevant context from PageIndex
      console.log(`🔍 Searching PageIndex for: "${question}"`);
      console.log(`📄 Document: ${knowledgeBaseId}`);
      const searchResponse = await this.mcpClient.search(question, knowledgeBaseId);
      
      console.log('📦 Search response received:', JSON.stringify(searchResponse, null, 2).substring(0, 500));

      // Extract context from search results
      const context = this.extractContext(searchResponse);
      console.log(`📝 Extracted context length: ${context.length} characters`);
      console.log(`📝 Context preview: ${context.substring(0, 200)}...`);

      if (!context || context.trim().length === 0) {
        console.log('⚠️ No context extracted from search response');
        return {
          answer: 'No relevant information found in the document for your question.',
          sources: [],
          knowledgeBaseId,
        };
      }

      // Step 2: Generate answer using LLM
      console.log('🤖 Generating answer with LLM...');
      const answer = await this.llmProvider.generateAnswer(context, question);
      console.log(`✅ Answer generated: ${answer ? 'Success' : 'FAILED - undefined'}`);
      console.log(`📝 Answer preview: ${answer?.substring(0, 100)}...`);

      return {
        answer,
        sources: this.parseSources(searchResponse),
        knowledgeBaseId,
      };
    } catch (error: any) {
      console.error('❌ Query failed:', error);
      throw new Error(`Query failed: ${error.message}`);
    }
  }

  async listKnowledgeBases(): Promise<any[]> {
    return await this.mcpClient.listKnowledgeBases();
  }

  async deleteKnowledgeBase(knowledgeBaseId: string): Promise<void> {
    await this.mcpClient.deleteKnowledgeBase(knowledgeBaseId);
  }

  private extractContext(searchResponse: any): string {
    console.log('🔍 Extracting context from search response...');
    console.log('Response type:', typeof searchResponse);
    console.log('Has content?', !!searchResponse?.content);
    console.log('Is array?', Array.isArray(searchResponse?.content));
    
    // Parse the MCP response to extract relevant text
    if (searchResponse.content && Array.isArray(searchResponse.content)) {
      const extracted = searchResponse.content
        .map((item: any) => {
          if (item.type === 'text') {
            console.log('✓ Found text item, type:', typeof item.text);
            
            // Handle different formats of item.text
            if (typeof item.text === 'string') {
              return item.text;
            } else if (Array.isArray(item.text)) {
              // Array of page objects: [{page: 1, text: "..."}, ...]
              return item.text
                .map((p: any) => {
                  if (typeof p === 'string') return p;
                  if (typeof p === 'object' && p.text) return p.text;
                  if (typeof p === 'object' && p.content) return p.content;
                  return '';
                })
                .filter((t: string) => t)
                .join('\n\n---PAGE BREAK---\n\n');
            } else if (typeof item.text === 'object' && item.text !== null) {
              // Single object with text property
              return item.text.text || item.text.content || JSON.stringify(item.text);
            }
          }
          return '';
        })
        .filter((t: string) => t)
        .join('\n\n');
      
      console.log('✅ Extracted from content array, length:', extracted.length);
      return extracted;
    }

    // Fallback for different response formats
    if (typeof searchResponse === 'string') {
      console.log('✅ Response is string, length:', searchResponse.length);
      return searchResponse;
    }

    console.log('⚠️ Using JSON stringify fallback');
    return JSON.stringify(searchResponse);
  }

  private parseSources(searchResponse: any): any[] {
    // Extract source information from the search response
    const sources: any[] = [];

    if (searchResponse.content && Array.isArray(searchResponse.content)) {
      searchResponse.content.forEach((item: any) => {
        if (item.type === 'text' && item.text) {
          // Handle different text formats
          let textContent = '';
          if (typeof item.text === 'string') {
            textContent = item.text;
          } else if (Array.isArray(item.text)) {
            textContent = item.text.map((p: any) => p.text || '').join(' ');
          } else if (typeof item.text === 'object') {
            textContent = item.text.text || item.text.content || JSON.stringify(item.text);
          }
          
          sources.push({
            content: textContent.substring(0, 200) + '...', // Preview
            relevance: 1.0,
            metadata: item.metadata || {},
          });
        }
      });
    }

    return sources;
  }
}
