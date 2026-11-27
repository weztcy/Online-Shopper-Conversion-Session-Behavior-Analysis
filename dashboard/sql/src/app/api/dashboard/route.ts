import { NextRequest, NextResponse } from 'next/server';
import { queryDashboardData } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const data = await queryDashboardData({
      month: sp.get('month') || 'ALL',
      visitorType: sp.get('visitorType') || 'ALL',
      dayType: sp.get('dayType') || 'ALL',
      excludeDuplicates: sp.get('excludeDuplicates') === 'true',
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('Dashboard query error:', error);
    return NextResponse.json(
      { error: 'Gagal memuat data analitik sesi.' },
      { status: 500 }
    );
  }
}
