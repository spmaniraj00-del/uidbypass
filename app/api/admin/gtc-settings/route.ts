import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getSetting, setSetting } from '@/models/Settings';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return (session?.user as any)?.role === 'admin';
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();

    const apiUrl = await getSetting('gtc_api_url') || 'https://gtccheats.xyz/Api/uidbypassapi/api_user.php';
    const apiKey = await getSetting('gtc_api_key') || process.env.GTC_API_KEY || '';

    return NextResponse.json({
      success: true,
      data: {
        apiUrl,
        apiKey
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const body = await request.json();
    const { apiUrl, apiKey } = body;

    if (apiUrl !== undefined) {
      if (typeof apiUrl !== 'string' || apiUrl.trim().length === 0) {
        return NextResponse.json({ success: false, error: 'API URL cannot be empty' }, { status: 400 });
      }
      await setSetting('gtc_api_url', apiUrl.trim());
    }

    if (apiKey !== undefined) {
      if (typeof apiKey !== 'string' || apiKey.trim().length === 0) {
        return NextResponse.json({ success: false, error: 'API Key cannot be empty' }, { status: 400 });
      }
      await setSetting('gtc_api_key', apiKey.trim());
    }

    const updatedUrl = await getSetting('gtc_api_url') || 'https://gtccheats.xyz/Api/uidbypassapi/api_user.php';
    const updatedKey = await getSetting('gtc_api_key') || process.env.GTC_API_KEY || '';

    return NextResponse.json({
      success: true,
      message: 'GTC API settings updated successfully',
      data: { apiUrl: updatedUrl, apiKey: updatedKey }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
