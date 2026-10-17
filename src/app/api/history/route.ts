import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { SavedHistoryItem } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({
        success: true,
        authenticated: false,
        isConfigured: false,
        items: [] as SavedHistoryItem[],
      });
    }

    // Verify session
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({
        success: true,
        authenticated: false,
        isConfigured: true,
        items: [] as SavedHistoryItem[],
      });
    }

    // Query user's records in parallel with RLS enforcement
    const [scansRes, weatherRes, convsRes, econRes] = await Promise.all([
      supabase
        .from('crop_scans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('weather_advisories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('economic_calculations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    const items: SavedHistoryItem[] = [];

    // Map crop scans
    if (scansRes.data) {
      for (const s of scansRes.data) {
        items.push({
          id: s.id,
          type: 'crop_scan',
          title: `${s.crop_name} - ${s.suspected_issue || 'Analysis'}`,
          summary: s.symptoms,
          data: s.assessment,
          created_at: s.created_at,
        });
      }
    }

    // Map weather advisories
    if (weatherRes.data) {
      for (const w of weatherRes.data) {
        items.push({
          id: w.id,
          type: 'weather_advisory',
          title: `Weather Advisory - ${w.location_name}`,
          summary: w.advisories?.[0]?.title || 'Weather snapshot',
          data: w.weather_snapshot,
          created_at: w.created_at,
        });
      }
    }

    // Map conversations
    if (convsRes.data) {
      for (const c of convsRes.data) {
        items.push({
          id: c.id,
          type: 'assistant_chat',
          title: c.title,
          summary: 'Farming consultation',
          data: { conversation_id: c.id },
          created_at: c.created_at,
        });
      }
    }

    // Map economic calculations
    if (econRes.data) {
      for (const e of econRes.data) {
        items.push({
          id: e.id,
          type: 'economics_calculation',
          title: `Payback Analysis - ${e.equipment_name}`,
          summary: `Payback in ${e.result_data?.payback_period_years || 1} years`,
          data: e.result_data,
          created_at: e.created_at,
        });
      }
    }

    // Sort by created_at descending
    items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({
      success: true,
      authenticated: true,
      isConfigured: true,
      items,
    });
  } catch (error: any) {
    console.error("Error in GET /api/history:", error);
    return NextResponse.json(
      { error: "Failed to fetch user history" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      // Supabase is not configured; caller will store in localStorage
      return NextResponse.json({ success: true, storedLocally: true });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in to sync records." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { type, title, data } = body;

    let insertedId = `hist-${Date.now()}`;

    if (type === 'crop_scan' && data) {
      const { data: inserted, error } = await supabase
        .from('crop_scans')
        .insert({
          user_id: user.id,
          crop_name: data.crop_name || 'Crop',
          symptoms: data.symptoms || '',
          image_url: data.image_url || null,
          suspected_issue: data.suspected_issue || null,
          category: data.category || 'unknown',
          confidence_score: data.confidence_score || null,
          assessment: data,
        })
        .select('id')
        .single();

      if (error) throw error;
      if (inserted) insertedId = inserted.id;
    } else if (type === 'weather_advisory' && data) {
      const { data: inserted, error } = await supabase
        .from('weather_advisories')
        .insert({
          user_id: user.id,
          location_name: data.location?.name || 'Local Farm',
          weather_snapshot: data,
          advisories: data.advisories || [],
        })
        .select('id')
        .single();

      if (error) throw error;
      if (inserted) insertedId = inserted.id;
    } else if (type === 'assistant_chat' && title) {
      const { data: inserted, error } = await supabase
        .from('conversations')
        .insert({
          user_id: user.id,
          title: title || 'Farming Consultation',
        })
        .select('id')
        .single();

      if (error) throw error;
      if (inserted) insertedId = inserted.id;
    } else if (type === 'economics_calculation' && data) {
      const { data: inserted, error } = await supabase
        .from('economic_calculations')
        .insert({
          user_id: user.id,
          equipment_name: data.input?.equipment_name || title || 'Equipment',
          input_data: data.input || {},
          result_data: data,
        })
        .select('id')
        .single();

      if (error) throw error;
      if (inserted) insertedId = inserted.id;
    }

    return NextResponse.json({ success: true, id: insertedId });
  } catch (error: any) {
    console.error("Error in POST /api/history:", error);
    return NextResponse.json(
      { error: error.message || "Failed to save history record" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ success: true, storedLocally: true });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in to delete records." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const clearAll = searchParams.get('clearAll') === 'true';
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (clearAll) {
      await Promise.all([
        supabase.from('crop_scans').delete().eq('user_id', user.id),
        supabase.from('weather_advisories').delete().eq('user_id', user.id),
        supabase.from('conversations').delete().eq('user_id', user.id),
        supabase.from('economic_calculations').delete().eq('user_id', user.id),
      ]);
      return NextResponse.json({ success: true, cleared: 'all' });
    }

    if (!id) {
      return NextResponse.json({ error: "Missing record id to delete" }, { status: 400 });
    }

    // Delete specific item by type and verify user_id ownership
    if (type === 'crop_scan') {
      await supabase.from('crop_scans').delete().eq('id', id).eq('user_id', user.id);
    } else if (type === 'weather_advisory') {
      await supabase.from('weather_advisories').delete().eq('id', id).eq('user_id', user.id);
    } else if (type === 'assistant_chat') {
      await supabase.from('conversations').delete().eq('id', id).eq('user_id', user.id);
    } else if (type === 'economics_calculation') {
      await supabase.from('economic_calculations').delete().eq('id', id).eq('user_id', user.id);
    } else {
      // Try deleting across tables where id matches and belongs to user
      await Promise.all([
        supabase.from('crop_scans').delete().eq('id', id).eq('user_id', user.id),
        supabase.from('weather_advisories').delete().eq('id', id).eq('user_id', user.id),
        supabase.from('conversations').delete().eq('id', id).eq('user_id', user.id),
        supabase.from('economic_calculations').delete().eq('id', id).eq('user_id', user.id),
      ]);
    }

    return NextResponse.json({ success: true, deleted: id });
  } catch (error: any) {
    console.error("Error in DELETE /api/history:", error);
    return NextResponse.json(
      { error: "Failed to delete record" },
      { status: 500 }
    );
  }
}
