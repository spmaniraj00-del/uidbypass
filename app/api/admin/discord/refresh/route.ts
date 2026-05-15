import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DiscordMember from '@/models/DiscordMember';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const session = await getServerSession(authOptions);
    const isAdmin = session?.user && (session.user as any).role === 'admin';
    const isCron = authHeader === `Bearer ${process.env.CRON_SECRET}`;

    if (!isAdmin && !isCron) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const members = await DiscordMember.find({ refreshToken: { $exists: true, $ne: null } });

    let refreshed = 0;
    let failed = 0;

    const clientId = '1503274589508341861';
    const clientSecret = 'Fkg3LXeXkXMAeiwiayYNG6gxyNcKeL1c';

    for (const member of members) {
      try {
        const params = new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'refresh_token',
          refresh_token: member.refreshToken!
        });

        const response = await fetch('https://discord.com/api/oauth2/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: params
        });

        const data = await response.json();

        if (response.ok && data.access_token) {
          member.accessToken = data.access_token;
          member.refreshToken = data.refresh_token || member.refreshToken;
          member.expiresAt = Math.floor(Date.now() / 1000) + data.expires_in;
          await member.save();
          refreshed++;
        } else {
          failed++;
        }
      } catch (err) {
        failed++;
      }
    }

    return NextResponse.json({ success: true, refreshed, failed });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
