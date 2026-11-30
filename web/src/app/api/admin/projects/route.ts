import { NextResponse } from 'next/server';
import { getAllProjects, getAllUsers } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const [projects, users] = await Promise.all([getAllProjects(), getAllUsers()]);
    const userMap = new Map(users.map((u) => [u.id, u]));

    const enriched = projects
      .map((p) => {
        const owner = userMap.get(p.userId);
        return {
          ...p,
          userFullName: owner?.fullName || 'Scholar',
          userEmail: owner?.email || p.userId,
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const byTool: Record<string, number> = {};
    for (const p of enriched) {
      byTool[p.toolId] = (byTool[p.toolId] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      projects: enriched,
      byTool,
    });
  } catch (error: any) {
    console.error('Error fetching admin projects:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
