import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import ClientPortal from '@/models/ClientPortal';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import crypto from 'crypto';

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return (session?.user as any)?.role === 'admin';
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    await dbConnect();
    const clients = await ClientPortal.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: clients });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const { name } = await request.json();
    await dbConnect();
    const token = crypto.randomBytes(16).toString('hex');
    const client = await ClientPortal.create({ name, token });
    return NextResponse.json({ success: true, data: client });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    await dbConnect();
    await ClientPortal.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
