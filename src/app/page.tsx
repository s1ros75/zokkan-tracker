import { HomeUpcoming } from '@/features/home/HomeUpcoming';

// S01 ホーム（発売予定）
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">発売予定</h1>
      <div className="mt-4">
        <HomeUpcoming />
      </div>
    </main>
  );
}
