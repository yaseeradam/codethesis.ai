import { NextRequest, NextResponse } from 'next/server';
import { getAllUsers, createNotification } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const title = String(body.title || '').trim();
    const message = String(body.message || '').trim();
    const link = String(body.link || '/dashboard').trim();

    if (!title || !message) {
      return NextResponse.json({ success: false, error: 'Title and message are required.' }, { status: 400 });
    }

    const users = await getAllUsers();
    const activeUsers = users.filter((u) => u.status !== 'suspended');

    await Promise.all(
      activeUsers.map((u) =>
        createNotification({
          userId: u.id,
          title,
          message,
          type: 'system',
          link,
        }).catch(() => {})
      )
    );

    return NextResponse.json({
      success: true,
      sentCount: activeUsers.length,
      message: `Broadcast sent to ${activeUsers.length} user(s).`,
    });
  } catch (error: any) {
    console.error('Broadcast error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
