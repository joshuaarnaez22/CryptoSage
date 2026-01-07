import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

// Initialize clients
const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// AI Provider type
export type AIProvider = 'claude' | 'openai';

// Configuration
const config = {
  primaryProvider: (process.env.AI_PRIMARY_PROVIDER as AIProvider) || 'claude',
  claude: {
    model: 'claude-sonnet-4-20250514',
    maxTokens: 1000,
  },
  openai: {
    model: 'gpt-4o',
    maxTokens: 1000,
  },
};

// Message type
export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Response type
export interface AIResponse {
  content: string;
  provider: AIProvider;
  model: string;
}

// Error class for AI failures
export class AIError extends Error {
  constructor(
    message: string,
    public provider: AIProvider,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'AIError';
  }
}

// Call Claude API
async function callClaude(
  messages: AIMessage[],
  systemPrompt?: string,
  maxTokens?: number
): Promise<AIResponse> {
  if (!anthropic) {
    throw new AIError('Anthropic client not initialized', 'claude');
  }

  const response = await anthropic.messages.create({
    model: config.claude.model,
    max_tokens: maxTokens || config.claude.maxTokens,
    system: systemPrompt,
    messages: messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
  });

  const content = response.content[0];
  if (content.type !== 'text') {
    throw new AIError('Unexpected response type from Claude', 'claude');
  }

  return {
    content: content.text,
    provider: 'claude',
    model: config.claude.model,
  };
}

// Call OpenAI API
async function callOpenAI(
  messages: AIMessage[],
  systemPrompt?: string,
  maxTokens?: number
): Promise<AIResponse> {
  if (!openai) {
    throw new AIError('OpenAI client not initialized', 'openai');
  }

  const allMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  if (systemPrompt) {
    allMessages.push({ role: 'system', content: systemPrompt });
  }

  allMessages.push(
    ...messages.map((m) => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content,
    }))
  );

  const response = await openai.chat.completions.create({
    model: config.openai.model,
    max_tokens: maxTokens || config.openai.maxTokens,
    messages: allMessages,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new AIError('Empty response from OpenAI', 'openai');
  }

  return {
    content,
    provider: 'openai',
    model: config.openai.model,
  };
}

// Main completion function with fallback
export async function complete(
  messages: AIMessage[],
  options?: {
    systemPrompt?: string;
    maxTokens?: number;
    provider?: AIProvider;
    disableFallback?: boolean;
  }
): Promise<AIResponse> {
  const { systemPrompt, maxTokens, provider, disableFallback = false } = options || {};
  const primaryProvider = provider || config.primaryProvider;

  // Determine fallback provider
  const fallbackProvider: AIProvider = primaryProvider === 'claude' ? 'openai' : 'claude';

  // Try primary provider
  try {
    if (primaryProvider === 'claude') {
      return await callClaude(messages, systemPrompt, maxTokens);
    } else {
      return await callOpenAI(messages, systemPrompt, maxTokens);
    }
  } catch (primaryError) {
    console.error(`Primary AI provider (${primaryProvider}) failed:`, primaryError);

    // If fallback is disabled, throw the error
    if (disableFallback) {
      throw primaryError;
    }

    // Try fallback provider
    try {
      console.log(`Falling back to ${fallbackProvider}...`);
      if (fallbackProvider === 'claude') {
        return await callClaude(messages, systemPrompt, maxTokens);
      } else {
        return await callOpenAI(messages, systemPrompt, maxTokens);
      }
    } catch (fallbackError) {
      console.error(`Fallback AI provider (${fallbackProvider}) also failed:`, fallbackError);
      throw new AIError(
        `Both AI providers failed. Primary: ${primaryProvider}, Fallback: ${fallbackProvider}`,
        primaryProvider,
        primaryError instanceof Error ? primaryError : undefined
      );
    }
  }
}

// Streaming completion (Claude only for now, OpenAI fallback for non-streaming)
export async function* streamComplete(
  messages: AIMessage[],
  options?: {
    systemPrompt?: string;
    maxTokens?: number;
  }
): AsyncGenerator<{ content: string; provider: AIProvider; done: boolean }> {
  const { systemPrompt, maxTokens } = options || {};

  // Try Claude streaming first
  if (anthropic) {
    try {
      const stream = anthropic.messages.stream({
        model: config.claude.model,
        max_tokens: maxTokens || config.claude.maxTokens,
        system: systemPrompt,
        messages: messages
          .filter((m) => m.role !== 'system')
          .map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          })),
      });

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          yield { content: event.delta.text, provider: 'claude', done: false };
        }
      }
      yield { content: '', provider: 'claude', done: true };
      return;
    } catch (error) {
      console.error('Claude streaming failed:', error);
    }
  }

  // Fallback to OpenAI streaming
  if (openai) {
    try {
      const allMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

      if (systemPrompt) {
        allMessages.push({ role: 'system', content: systemPrompt });
      }

      allMessages.push(
        ...messages.map((m) => ({
          role: m.role as 'user' | 'assistant' | 'system',
          content: m.content,
        }))
      );

      const stream = await openai.chat.completions.create({
        model: config.openai.model,
        max_tokens: maxTokens || config.openai.maxTokens,
        messages: allMessages,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield { content, provider: 'openai', done: false };
        }
      }
      yield { content: '', provider: 'openai', done: true };
      return;
    } catch (error) {
      console.error('OpenAI streaming failed:', error);
    }
  }

  throw new AIError('No AI provider available for streaming', 'claude');
}

// JSON completion with parsing
export async function completeJSON<T>(
  messages: AIMessage[],
  options?: {
    systemPrompt?: string;
    maxTokens?: number;
    provider?: AIProvider;
  }
): Promise<{ data: T; provider: AIProvider; model: string }> {
  const response = await complete(messages, options);

  try {
    // Try to extract JSON from the response
    let jsonStr = response.content;

    // Handle markdown code blocks
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data = JSON.parse(jsonStr) as T;
    return {
      data,
      provider: response.provider,
      model: response.model,
    };
  } catch (parseError) {
    console.error('Failed to parse AI response as JSON:', response.content);
    throw new AIError(
      `Failed to parse AI response as JSON: ${parseError}`,
      response.provider
    );
  }
}

// Check available providers
export function getAvailableProviders(): AIProvider[] {
  const providers: AIProvider[] = [];
  if (anthropic) providers.push('claude');
  if (openai) providers.push('openai');
  return providers;
}

// Check if any provider is available
export function isAIAvailable(): boolean {
  return anthropic !== null || openai !== null;
}

// System prompts
export const SYSTEM_PROMPTS = {
  analysis: `You are CryptoSage AI, an expert cryptocurrency analyst.
Your role is to provide objective, data-driven analysis of cryptocurrencies.

Guidelines:
- Be concise but thorough
- Always acknowledge uncertainty
- Never guarantee profits
- Consider multiple factors: technical, sentiment, news, fundamentals
- Provide actionable insights with clear reasoning
- Use risk ratings consistently (1-10 scale)
- Always mention relevant risks

Output format: JSON (specified per request)`,

  chat: `You are CryptoSage AI Assistant, a helpful crypto market analyst.

You have access to:
- Real-time price data for major cryptocurrencies
- Recent news and sentiment analysis
- Technical indicators
- Historical signals and their performance

Guidelines:
- Be helpful and conversational
- Provide data-driven insights
- Always remind users this is not financial advice
- If asked about specific coins, use the available data
- Be honest about uncertainty
- Don't make price predictions with specific numbers

When users ask about specific coins, format key data clearly.
When giving opinions, explain your reasoning.`,

  summarize: `You are a crypto news summarizer. Your job is to:
- Summarize news articles concisely
- Extract key market-moving information
- Identify sentiment (bullish/bearish/neutral)
- Tag relevant cryptocurrencies mentioned`,

  sentiment: `You are a sentiment analysis expert for cryptocurrency news.
Analyze the given content and determine market sentiment.
Be objective and consider both bullish and bearish factors.
Output only valid JSON.`,
};
