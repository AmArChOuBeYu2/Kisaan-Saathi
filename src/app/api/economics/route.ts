import { NextRequest, NextResponse } from 'next/server';
import { EconomicsInputSchema } from '@/lib/validation/schemas';
import { calculateFarmEconomics } from '@/services/economics';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = EconomicsInputSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Invalid economic parameters", details: validated.error.issues },
        { status: 400 }
      );
    }

    const result = calculateFarmEconomics(validated.data);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("API error in /api/economics:", error);
    return NextResponse.json(
      { error: "Failed to calculate farm economics" },
      { status: 500 }
    );
  }
}
