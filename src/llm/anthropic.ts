import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/index.js';
import { LLMProvider } from '../types/index.js';

export class AnthropicProvider implements LLMProvider {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: config.llm.anthropicApiKey,
    });
  }

  async generateAnswer(context: string, question: string): Promise<string> {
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

    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = response.content.find((block) => block.type === 'text');
    return textContent && 'text' in textContent ? textContent.text : 'No answer generated';
  }
}
