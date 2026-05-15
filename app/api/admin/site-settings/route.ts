import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;
import { getSetting, setSetting } from '@/models/Settings';
import { audit } from '@/lib/audit';

const SITE_KEYS = ['site_title', 'site_description', 'site_image', 'site_favicon', 'discord_free_days'];

export async function GET() {
  try {
    await dbConnect();

    const settings: Record<string, string> = {};
    for (const key of SITE_KEYS) {
      const val = await getSetting(key);
      settings[key] = val || '';
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const user = session.user as any;
    if (user?.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();

    for (const key of SITE_KEYS) {
      if (body[key] !== undefined) {
        await setSetting(key, body[key]);
      }
    }

    await audit({ action: 'Site Settings Updated', category: 'settings', actor: user?.name || 'admin' });

    return NextResponse.json({ success: true, message: 'Site settings updated' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
