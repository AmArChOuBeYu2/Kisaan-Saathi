import { NextRequest, NextResponse } from 'next/server';
import { technologyService } from '@/services/technology';
import { TechCategory } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') as TechCategory | 'all' | null;
    const maxBudgetStr = searchParams.get('maxBudget');
    const crop = searchParams.get('crop') || undefined;
    const location = searchParams.get('location') || undefined;
    const farmSize = searchParams.get('farmSize') || undefined;
    const ownership = searchParams.get('ownership') as any;
    const searchQuery = searchParams.get('q') || undefined;
    const enableLiveSearch = searchParams.get('live') !== 'false';

    const maxBudget = maxBudgetStr ? parseInt(maxBudgetStr, 10) : undefined;

    const items = await technologyService.getTechnologies({
      category: category || 'all',
      maxBudget,
      crop,
      location,
      farmSize,
      ownership,
      searchQuery,
      enableLiveSearch,
    });

    return NextResponse.json(items);
  } catch (error: any) {
    console.error("API error in /api/technology:", error);
    return NextResponse.json(
      { error: "Failed to load technology catalog" },
      { status: 500 }
    );
  }
}
