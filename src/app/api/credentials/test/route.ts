import { NextRequest, NextResponse } from 'next/server';

async function testOpenRouter(apiKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        message: `Connected! ${data.data?.length || 0} models available.`,
      };
    } else {
      const error = await response.json();
      return {
        success: false,
        message: error.error?.message || 'Invalid API key',
      };
    }
  } catch {
    return { success: false, message: 'Failed to connect to OpenRouter' };
  }
}

async function testAssemblyAI(apiKey: string): Promise<{ success: boolean; message: string }> {
  try {
    // AssemblyAI doesn't have a simple test endpoint, so we check the transcript list
    const response = await fetch('https://api.assemblyai.com/v2/transcript?limit=1', {
      headers: {
        'Authorization': apiKey,
      },
    });

    if (response.ok) {
      return { success: true, message: 'Connected to AssemblyAI!' };
    } else {
      const error = await response.json();
      return {
        success: false,
        message: error.error || 'Invalid API key',
      };
    }
  } catch {
    return { success: false, message: 'Failed to connect to AssemblyAI' };
  }
}

async function testOpenAI(apiKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        message: `Connected! ${data.data?.length || 0} models available.`,
      };
    } else {
      const error = await response.json();
      return {
        success: false,
        message: error.error?.message || 'Invalid API key',
      };
    }
  } catch {
    return { success: false, message: 'Failed to connect to OpenAI' };
  }
}

async function testAnthropic(apiKey: string): Promise<{ success: boolean; message: string }> {
  try {
    // Anthropic doesn't have a simple test endpoint, so we make a minimal request
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'Hi' }],
      }),
    });

    if (response.ok) {
      return { success: true, message: 'Connected to Anthropic!' };
    } else {
      const error = await response.json();
      // Even a 400 error with "model_not_found" means the API key is valid
      if (response.status === 400) {
        return { success: true, message: 'API key is valid!' };
      }
      return {
        success: false,
        message: error.error?.message || 'Invalid API key',
      };
    }
  } catch {
    return { success: false, message: 'Failed to connect to Anthropic' };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, credentials } = body as {
      type: string;
      credentials: Record<string, string>;
    };

    if (!type || !credentials) {
      return NextResponse.json(
        { error: 'Missing type or credentials' },
        { status: 400 }
      );
    }

    let result: { success: boolean; message: string };

    switch (type) {
      case 'openrouter':
        result = await testOpenRouter(credentials.api_key);
        break;
      case 'assemblyai':
        result = await testAssemblyAI(credentials.api_key);
        break;
      case 'openai':
        result = await testOpenAI(credentials.api_key);
        break;
      case 'anthropic':
        result = await testAnthropic(credentials.api_key);
        break;
      default:
        result = { success: false, message: `Unknown credential type: ${type}` };
    }

    if (result.success) {
      return NextResponse.json(result);
    } else {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }
  } catch (error) {
    console.error('Credential test error:', error);
    return NextResponse.json(
      { error: 'Failed to test credentials' },
      { status: 500 }
    );
  }
}
