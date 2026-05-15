import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';;;
import { ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import { audit } from '@/lib/audit';

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  const isAdmin = (session?.user as any)?.role === 'admin';
  return { isAdmin, name: session?.user?.name || 'admin' };
}

// PATCH /api/admin/user-actions
// body: { id, action: 'reset_ip' | 'reset_password', newPassword? }
export async function PATCH(request: Request) {
  const auth = await checkAdmin();
  if (!auth.isAdmin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const { id, action, newPassword } = await request.json();

    if (!id || !action) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
    }

    const user = await (User as any).findById(new ObjectId(id));
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }


    if (action === 'reset_password') {
      if (!newPassword) {
        return NextResponse.json({ success: false, error: 'Password is required' }, { status: 400 });
      }
      const hashed = await bcrypt.hash(newPassword, 10);
      await (User as any).findByIdAndUpdate(user._id, {
        password: hashed,
        passwordResetRequest: false,
      });
      await audit({ action: 'Password Reset', category: 'user', actor: auth.name, target: user.username });
      return NextResponse.json({ success: true, message: 'Password updated' });
    }

    if (action === 'dismiss_reset_request') {
      await (User as any).findByIdAndUpdate(user._id, { passwordResetRequest: false });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
