import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SECRET_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'vyro-products';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

async function verifyAdminSession(req: NextRequest) {
  const session = getServerSession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

function validateSupabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !SUPABASE_BUCKET) {
    return NextResponse.json(
      { error: 'Supabase Storage is not configured. Please set SUPABASE_URL, SUPABASE_SECRET_KEY, and SUPABASE_BUCKET environment variables.' },
      { status: 503 }
    );
  }
  return null;
}

function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 10);
  const extension = originalName.split('.').pop()?.toLowerCase() || 'jpg';
  return `product-${timestamp}-${randomSuffix}.${extension}`;
}

export async function POST(req: NextRequest) {
  const authError = await verifyAdminSession(req);
  if (authError) return authError;

  const configError = validateSupabaseConfig();
  if (configError) return configError;

  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const productId = formData.get('productId') ? parseInt(formData.get('productId') as string, 10) : null;

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });

    const uploadedImages = [];

    for (const file of files) {
      // Validate file type
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.type}. Only JPEG, PNG, and WebP are allowed.` },
          { status: 400 }
        );
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File too large: ${file.name}. Maximum size is 5MB.` },
          { status: 400 }
        );
      }

      // Generate unique filename
      const filename = generateUniqueFilename(file.name);
      const filePath = `products/${productId || 'temp'}/${filename}`;

      // Convert File to ArrayBuffer for upload
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Upload to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(filePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        console.error('Supabase upload error:', uploadError);
        return NextResponse.json(
          { error: `Failed to upload ${file.name}: ${uploadError.message}` },
          { status: 500 }
        );
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from(SUPABASE_BUCKET)
        .getPublicUrl(data.path);

      uploadedImages.push({
        url: publicUrlData.publicUrl,
        path: data.path,
        filename: filename,
        originalName: file.name,
        size: file.size,
        mimeType: file.type,
      });
    }

    return NextResponse.json({
      success: true,
      images: uploadedImages,
      message: `Successfully uploaded ${uploadedImages.length} image(s)`,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload images. Please try again.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const authError = await verifyAdminSession(req);
  if (authError) return authError;

  const configError = validateSupabaseConfig();
  if (configError) return configError;

  try {
    const { searchParams } = new URL(req.url);
    const pathsParam = searchParams.get('paths');

    if (!pathsParam) {
      return NextResponse.json({ error: 'No file paths provided' }, { status: 400 });
    }

    const paths = pathsParam.split(',').map(p => p.trim()).filter(Boolean);

    if (paths.length === 0) {
      return NextResponse.json({ error: 'At least one valid file path is required' }, { status: 400 });
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });

    const { data, error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .remove(paths);

    if (error) {
      console.error('Supabase delete error:', error);
      return NextResponse.json(
        { error: `Failed to delete images: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      deleted: data,
      message: `Successfully deleted ${data?.length || 0} image(s)`,
    });
  } catch (error) {
    console.error('Image delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete images. Please try again.' },
      { status: 500 }
    );
  }
}