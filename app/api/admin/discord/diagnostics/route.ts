import { NextResponse } from 'next/server';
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

    // Check if token is valid
    const botRes = await fetch('https://discord.com/api/v10/users/@me', {
      headers: { 'Authorization': `Bot ${botToken}` }
    });

    if (!botRes.ok) {
      return NextResponse.json({ success: false, error: 'Invalid Bot Token. Connection rejected by Discord.' });
    }

    const botData = await botRes.json();

    // Check if bot is in the guild
    const guildRes = await fetch(`https://discord.com/api/v10/guilds/${guildId}`, {
      headers: { 'Authorization': `Bot ${botToken}` }
    });

    if (guildRes.status === 404) {
      return NextResponse.json({ success: false, error: 'Bot is not in the target server or Server ID is invalid.' });
    }

    if (!guildRes.ok) {
      return NextResponse.json({ success: false, error: `Failed to fetch server info: Status ${guildRes.status}` });
    }

    const guildData = await guildRes.json();

    return NextResponse.json({
      success: true,
      botName: botData.username,
      guildName: guildData.name,
      message: 'Uplink established. All systems operational.'
    });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
