import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DiscordMember from '@/models/DiscordMember';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const members = await DiscordMember.find({}).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: members });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
