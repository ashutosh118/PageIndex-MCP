import { config } from '../config/index.js';
import { LLMProvider } from '../types/index.js';

export class OllamaProvider implements LLMProvider {
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = config.llm.ollamaBaseUrl || 'http://localhost:11434';
    this.model = config.llm.ollamaModel || 'llama3.2';
  }

  async generateAnswer(context: string, question: string): Promise<string> {
    console.log('🤖 Ollama: Generating answer...');
    console.log('📝 Model:', this.model);
    console.log('📝 Context length:', context.length);
    console.log('❓ Question:', question);
    
    const prompt = `You are a helpful assistant that answers questions based on the provided context.

Context:
${context}

Question: ${question}

Instructions:
- Answer the question based solely on the context provided
- If the context doesn't contain enough information, say so
- Be concise and accurate
- Cite specific parts of the context when relevant

Answer:`;

    try {
      console.log('📡 Calling Ollama API...');
      console.log(`🔗 URL: ${this.baseUrl}/api/generate`);
      
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 1000,
          },
        }),
        // Increase timeout for complex questions and large context (3 minutes)
        signal: AbortSignal.timeout(180000), // 3 minutes
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as { response?: string };
      const answer = data.response || 'No answer generated';
      
      console.log('✅ Ollama response received');
      console.log('📝 Answer length:', answer.length);
      console.log('📝 Answer preview:', answer.substring(0, 100));
      
      return answer;
    } catch (error: any) {
      console.error('❌ Ollama API error:', error);
      
      // Provide helpful error messages
      if (error.name === 'AbortError' || error.code === 'UND_ERR_HEADERS_TIMEOUT') {
        throw new Error(
          `Ollama request timed out. This usually means:\n` +
          `1. Ollama is not running - Start it with: ollama serve\n` +
          `2. Model is loading for the first time (can take 30-60s)\n` +
          `3. Model "${this.model}" is not installed - Install it with: ollama pull ${this.model}`
        );
      }
      
      if (error.code === 'ECONNREFUSED' || error.cause?.code === 'ECONNREFUSED') {
        throw new Error(
          `Cannot connect to Ollama at ${this.baseUrl}.\n` +
          `Make sure Ollama is running with: ollama serve\n` +
          `Or check if it's running on a different port.`
        );
      }
      
      throw error;
    }
  }
}
