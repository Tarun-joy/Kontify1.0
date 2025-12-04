import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET - Fetch user's credentials
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from('user_credentials')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    // Return credential status (not the actual keys for security)
    const credentials = {
      openrouter: {
        configured: Boolean(data?.openrouter_api_key),
        lastUpdated: data?.updated_at,
      },
      assemblyai: {
        configured: Boolean(data?.assemblyai_api_key),
        lastUpdated: data?.updated_at,
      },
    };

    return NextResponse.json({ credentials });
  } catch (error) {
    console.error('Credentials fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch credentials' },
      { status: 500 }
    );
  }
}

// POST - Save credentials
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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

    // Map credential type to database column
    const columnMap: Record<string, string> = {
      openrouter: 'openrouter_api_key',
      assemblyai: 'assemblyai_api_key',
    };

    const column = columnMap[type];
    if (!column) {
      return NextResponse.json(
        { error: `Unsupported credential type: ${type}` },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('user_credentials')
      .upsert({
        user_id: user.id,
        [column]: credentials.api_key || null,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Credentials save error:', error);
    return NextResponse.json(
      { error: 'Failed to save credentials' },
      { status: 500 }
    );
  }
}

// DELETE - Remove a credential
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (!type) {
      return NextResponse.json(
        { error: 'Missing credential type' },
        { status: 400 }
      );
    }

    const columnMap: Record<string, string> = {
      openrouter: 'openrouter_api_key',
      assemblyai: 'assemblyai_api_key',
    };

    const column = columnMap[type];
    if (!column) {
      return NextResponse.json(
        { error: `Unsupported credential type: ${type}` },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('user_credentials')
      .update({
        [column]: null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Credentials delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete credential' },
      { status: 500 }
    );
  }
}
