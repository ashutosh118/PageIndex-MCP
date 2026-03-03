export interface PageIndexConfig {
  apiKey: string;
  mcpUrl: string;
}

export interface KnowledgeBase {
  id: string;
  name: string;
  createdAt: string;
  fileCount?: number;
}

export interface SearchResult {
  content: string;
  relevance: number;
  metadata?: Record<string, any>;
}

export interface RAGResponse {
  answer: string;
  sources: SearchResult[];
  knowledgeBaseId: string;
}

export interface FileUploadResult {
  success: boolean;
  knowledgeBaseId: string;
  fileName: string;
  message: string;
}

export interface QueryRequest {
  knowledgeBaseId: string;
  question: string;
}

export interface LLMProvider {
  generateAnswer(context: string, question: string): Promise<string>;
}
