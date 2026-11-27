import DashboardClient from '@/components/DashboardClient';
import { queryDashboardData } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialData = await queryDashboardData({
    month: 'ALL',
    visitorType: 'ALL',
    dayType: 'ALL',
    excludeDuplicates: false,
  });

  return <DashboardClient initialData={initialData} />;
}
