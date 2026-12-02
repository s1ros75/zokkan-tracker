import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'このアプリについて | 続刊トラッカー' };

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-blue-800 underline underline-offset-2" rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-lg border border-gray-200 bg-white p-5">
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed text-gray-800">{children}</div>
    </section>
  );
}

// このアプリについて（データの出どころ・ライセンス・保存の仕方）
export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">このアプリについて</h1>
      <p className="mt-4 text-gray-800">
        続刊トラッカーは、集めている漫画の次の巻の発売日を追いかけて、買い忘れと二重買いを防ぐための Web
        アプリです。無料で、広告もありません。
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <Section id="data-source" title="書誌データの出どころ">
          <p>
            タイトル・著者・出版社・巻数・発売日などの書誌データは、
            <ExternalLink href="https://ndlsearch.ndl.go.jp/">国立国会図書館サーチ</ExternalLink>
            の API から取得しています。
          </p>
          <ul className="list-disc pl-5">
            <li>
              国立国会図書館が作成した書誌データ：国立国会図書館（国立国会図書館蔵書）に由来します。ライセンスは
              <ExternalLink href="https://creativecommons.org/licenses/by/4.0/deed.ja">
                クリエイティブ・コモンズ 表示 4.0 国際 パブリック・ライセンス（CC BY 4.0）
              </ExternalLink>
              です。
            </li>
            <li>
              発売前の本（近刊）の情報：
              <ExternalLink href="https://www.jpo.or.jp/">出版情報登録センター（JPRO）</ExternalLink>
              が提供するデータに由来します。
            </li>
            <li>一部の書誌データ：国立情報学研究所の CiNii Research に由来します。</li>
          </ul>
          <p>
            近刊の情報は、実際に発売される本と内容（発売日など）が異なる場合があります。購入の前に、出版社や書店の情報もご確認ください。
          </p>
          <p>このアプリは書誌データを整理して表示しています（表紙の画像は表示していません）。</p>
        </Section>

        <Section id="storage" title="本棚のデータの保存の仕方">
          <p>
            本棚に登録したシリーズと、持っている巻の記録は、お使いのブラウザの中（IndexedDB）にだけ保存します。サーバーには保存せず、アカウントも作りません。
          </p>
          <ul className="list-disc pl-5">
            <li>別のブラウザや別の端末では、本棚は空の状態から始まります。</li>
            <li>ブラウザの設定で「サイトのデータ」を消すと、本棚も消えます。</li>
            <li>
              Safari では、しばらくこのサイトを開かないと、ブラウザがデータを消すことがあります。
            </li>
          </ul>
          <p>
            サーバーに送るのは、検索するときの検索語と、最新巻を調べるときの本棚のシリーズの識別子（タイトルと著者）だけです。これらは国立国会図書館サーチに問い合わせるためだけに使います。同じ検索を速くするため、検索語ごとの結果を最大6時間サーバーのメモリに一時的に置きますが、誰が検索したか、誰の本棚かは記録しません。持っている巻の記録は送りません。
          </p>
        </Section>

        <Section id="source-code" title="ソースコード">
          <p>
            このアプリのソースコードは
            <ExternalLink href="https://github.com/s1ros75/zokkan-tracker">GitHub</ExternalLink>
            で公開しています。
          </p>
        </Section>
      </div>

      <p className="mt-6">
        <Link href="/" className="font-semibold text-blue-800 underline underline-offset-2">
          ホーム（発売予定）へ
        </Link>
      </p>
    </main>
  );
}
