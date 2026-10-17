import { NextRequest, NextResponse } from 'next/server';
import { CropScanRequestSchema } from '@/lib/validation/schemas';
import { cropVisionService } from '@/services/crop-vision';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = CropScanRequestSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Invalid scan data", details: validatedData.error.issues },
        { status: 400 }
      );
    }

    // Check base64 image size limit if provided (max ~5MB base64 is ~7MB string)
    if (validatedData.data.image_data_url && validatedData.data.image_data_url.length > 7 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image file exceeds maximum allowable size (5MB). Please upload a compressed image." },
        { status: 413 }
      );
    }

    const result = await cropVisionService.analyzeCropImage(validatedData.data);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("API error in /api/scan:", error);
    return NextResponse.json(
      { error: "Failed to complete crop scan analysis" },
      { status: 500 }
    );
  }
}
