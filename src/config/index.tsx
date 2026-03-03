import dotenv from 'dotenv';

dotenv.config();

export const config = {
  pageIndex: {
    apiKey: process.env.PAGEINDEX_API_KEY || '',
    mcpUrl: 'https://api.pageindex.ai/mcp',
  },
  llm: {
    provider: process.env.LLM_PROVIDER || 'openai', // 'openai', 'anthropic', 'gemini', or 'ollama'
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
  },
};

export function validateConfig() {
  if (!config.pageIndex.apiKey) {
    throw new Error('PAGEINDEX_API_KEY is required. Get one from: https://dash.pageindex.ai/api-keys');
  }

  if (config.llm.provider === 'openai' && !config.llm.openaiApiKey) {
    throw new Error('OPENAI_API_KEY is required when using OpenAI provider');
  }

  if (config.llm.provider === 'anthropic' && !config.llm.anthropicApiKey) {
    throw new Error('ANTHROPIC_API_KEY is required when using Anthropic provider');
  }

  if (config.llm.provider === 'gemini' && !config.llm.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is required when using Gemini provider');
  }

  // Ollama doesn't require API key validation, just check if provider is set
  if (config.llm.provider === 'ollama') {
    console.log(`Using Ollama with model: ${config.llm.ollamaModel} at ${config.llm.ollamaBaseUrl}`);
  }
}
