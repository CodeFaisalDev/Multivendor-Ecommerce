import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/app/lib/auth';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

let timeOffset: number | null = null;

async function getRealTimestamp(): Promise<number> {
  const systemNow = Math.floor(Date.now() / 1000);
  if (timeOffset !== null) {
    return systemNow + timeOffset;
  }
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch('https://www.google.com', { method: 'HEAD', signal: controller.signal });
    clearTimeout(timeoutId);
    const dateStr = res.headers.get('date');
    if (dateStr) {
      const realNow = Math.floor(new Date(dateStr).getTime() / 1000);
      timeOffset = realNow - systemNow;
      return realNow;
    }
  } catch (err) {
    console.error('Failed to sync time offset:', err);
  }
  return systemNow;
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = await getRealTimestamp();

    // Upload to Cloudinary using upload_stream with aligned timestamp
    const uploadResult = await new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'gadget_ecommerce',
          timestamp: timestamp,
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary Stream Error:', error);
            reject(error);
          } else {
            resolve(result);
          }
        }
      );
      uploadStream.end(buffer);
    });

    return NextResponse.json({ url: uploadResult.secure_url });
  } catch (error: any) {
    console.error('Upload endpoint error:', error);
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}
