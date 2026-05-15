import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DiscordMember from '@/models/DiscordMember';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if ((session?.user as any)?.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { botToken, guildId } = await request.json();

    if (!botToken || !guildId) {
      return NextResponse.json({ success: false, error: 'Bot Token and Guild ID are required' }, { status: 400 });
    }

    await dbConnect();

    const members = await DiscordMember.find({ accessToken: { $exists: true, $ne: null } });
    if (members.length === 0) {
      return NextResponse.json({ success: false, error: 'No authorized Discord members found in database.' }, { status: 404 });
    }

    let successCount = 0;
    let failCount = 0;

    const batchSize = 5;
    for (let i = 0; i < members.length; i += batchSize) {
      const batch = members.slice(i, i + batchSize);

      await Promise.all(batch.map(async (member) => {
        try {
          const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/members/${member.discordId}`, {
            method: 'PUT',
            headers: {
              'Authorization': `Bot ${botToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              access_token: member.accessToken
            })
          });

          if (res.status === 201 || res.status === 204) {
            successCount++;
          } else {
            failCount++;
            console.error(`Failed to pull ${member.username}: Status ${res.status}`);
          }
        } catch (error) {
          failCount++;
        }
      }));

      if (i + batchSize < members.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return NextResponse.json({
      success: true,
      message: `Pulled members completed. Success: ${successCount}, Failed/Already in server: ${failCount}`
    });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if ((session?.user as any)?.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const count = await DiscordMember.countDocuments({ accessToken: { $exists: true, $ne: null } });

    return NextResponse.json({ success: true, count });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
