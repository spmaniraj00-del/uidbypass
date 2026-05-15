import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Uid from '@/models/Uid';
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
    const users = await User.find({ role: 'user' })
      .select('username status apiEnabled dailyUidLimit maxUidLimit balance')
      .sort({ createdAt: -1 });

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const usersWithStats = await Promise.all(
      users.map(async (user: any) => {
        const totalUids = await Uid.countDocuments({ creator: user.username });
        const todayUids = await Uid.countDocuments({
          creator: user.username,
          createdAt: { $gte: startOfDay }
        });

        return {
          _id: user._id,
          username: user.username,
          status: user.status,
          apiEnabled: user.apiEnabled ?? true,
          dailyUidLimit: user.dailyUidLimit ?? 200,
          maxUidLimit: user.maxUidLimit ?? 500,
          balance: user.balance ?? 0,
          totalUids,
          todayUids,
        };
      })
    );

    return NextResponse.json({ success: true, data: usersWithStats });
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
    const { userId, dailyUidLimit, maxUidLimit, apiEnabled } = await request.json();

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    const updateFields: any = {};
    if (typeof dailyUidLimit === 'number') updateFields.dailyUidLimit = Math.max(0, dailyUidLimit);
    if (typeof maxUidLimit === 'number') updateFields.maxUidLimit = Math.max(0, maxUidLimit);
    if (typeof apiEnabled === 'boolean') updateFields.apiEnabled = apiEnabled;

    if (Object.keys(updateFields).length === 0) {
      return NextResponse.json({ success: false, error: 'No valid fields to update' }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(userId, updateFields, { new: true });
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        _id: user._id,
        username: user.username,
        dailyUidLimit: user.dailyUidLimit,
        maxUidLimit: user.maxUidLimit,
        apiEnabled: user.apiEnabled,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const { dailyUidLimit, maxUidLimit } = await request.json();

    const updateFields: any = {};
    if (typeof dailyUidLimit === 'number') updateFields.dailyUidLimit = Math.max(0, dailyUidLimit);
    if (typeof maxUidLimit === 'number') updateFields.maxUidLimit = Math.max(0, maxUidLimit);

    if (Object.keys(updateFields).length === 0) {
      return NextResponse.json({ success: false, error: 'No valid fields to update' }, { status: 400 });
    }

    const result = await User.updateMany({ role: 'user' }, updateFields);

    return NextResponse.json({
      success: true,
      data: { modifiedCount: result.modifiedCount, ...updateFields }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
