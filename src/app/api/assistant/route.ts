import { NextRequest, NextResponse } from 'next/server';
import { FarmingAssistantQuerySchema } from '@/lib/validation/schemas';
import { farmingAssistantService } from '@/services/farming-assistant';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = FarmingAssistantQuerySchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Invalid request data", details: validatedData.error.issues },
        { status: 400 }
      );
    }

    const response = await farmingAssistantService.processQuestion(validatedData.data);
    return NextResponse.json(response);
  } catch (error: any) {
    console.error("API error in /api/assistant:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while processing agricultural guidance" },
      { status: 500 }
    );
  }
}
