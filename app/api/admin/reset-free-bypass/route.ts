import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DiscordFreeUsage from '@/models/DiscordFreeUsage';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return (session?.user as any)?.role === 'admin';
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();

    const result = await DiscordFreeUsage.deleteMany({});

    return NextResponse.json({
      success: true,
      message: `Successfully reset free bypass limit for ${result.deletedCount} users. They can now claim another 7-day bypass.`
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
