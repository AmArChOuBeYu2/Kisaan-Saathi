import { NextRequest, NextResponse } from 'next/server';
import { WeatherQuerySchema } from '@/lib/validation/schemas';
import { weatherService } from '@/services/weather';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const latStr = searchParams.get('lat');
    const lonStr = searchParams.get('lon');
    const query = searchParams.get('query') || '';
    const crop = searchParams.get('crop') || undefined;
    const stage = searchParams.get('stage') || undefined;

    const lat = latStr ? parseFloat(latStr) : undefined;
    const lon = lonStr ? parseFloat(lonStr) : undefined;

    const validation = WeatherQuerySchema.safeParse({ latitude: lat, longitude: lon, query: query || undefined, crop, stage });
    if (!validation.success) {
      return NextResponse.json({ error: "Invalid weather query parameters" }, { status: 400 });
    }

    if (lat !== undefined && lon !== undefined && !isNaN(lat) && !isNaN(lon)) {
      const data = await weatherService.getWeatherByCoordinates(lat, lon, "Your GPS Coordinates", crop, stage);
      return NextResponse.json(data);
    }

    const searchQuery = query.trim() || 'Karnal';
    const data = await weatherService.getWeatherByQuery(searchQuery, crop, stage);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("API error in /api/weather:", error);
    return NextResponse.json(
      { error: "Unable to retrieve weather forecast" },
      { status: 502 }
    );
  }
}
