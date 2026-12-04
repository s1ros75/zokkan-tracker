import { HomeUpcoming } from '@/features/home/HomeUpcoming';
import { InstallHint } from '@/features/install/InstallHint';

// S01 ホーム（発売予定）
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <HomeUpcoming />
      <div className="mt-12 empty:hidden">
        <InstallHint />
      </div>
    </main>
  );
}
