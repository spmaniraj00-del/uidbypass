import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import FreePortal from '@/models/FreePortal';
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
    const portals = await FreePortal.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: portals });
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
    const { portalId, action, value } = body;

    if (!portalId) {
      return NextResponse.json({ success: false, error: 'Portal ID is required' }, { status: 400 });
    }

    const portal = await FreePortal.findById(portalId);
    if (!portal) {
      return NextResponse.json({ success: false, error: 'Portal not found' }, { status: 404 });
    }

    const update: any = {};

    switch (action) {
      case 'enable':
        update.status = 'active';
        break;
      case 'disable':
        update.status = 'disabled';
        break;
      case 'ban':
        update.status = 'banned';
        break;
      case 'stop':
        update.status = 'expired';
        break;

      case 'increase_duration': {

        const addHours = Math.min(value || 6, 48);
        const newExpiry = new Date(portal.expiresAt.getTime() + addHours * 60 * 60 * 1000);
        update.expiresAt = newExpiry;
        if (portal.status === 'expired') update.status = 'active';
        break;
      }
      case 'reduce_duration': {

        const reduceHours = Math.min(value || 6, 48);
        const newExpiry = new Date(portal.expiresAt.getTime() - reduceHours * 60 * 60 * 1000);
        if (newExpiry <= new Date()) {
          update.expiresAt = new Date();
          update.status = 'expired';
        } else {
          update.expiresAt = newExpiry;
        }
        break;
      }
      case 'set_max_duration': {
        const hours = Math.min(Math.max(1, value || 48), 48);
        update.maxDurationHours = hours;
        break;
      }
      default:
        return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
    }

    const updatedPortal = await FreePortal.findByIdAndUpdate(
      portalId,
      { $set: update },
      { new: true }
    );

    return NextResponse.json({ success: true, data: updatedPortal });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const { portalId } = await request.json();

    const result = await FreePortal.findByIdAndDelete(portalId);
    if (!result) {
      return NextResponse.json({ success: false, error: 'Portal not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Portal deleted by admin' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
