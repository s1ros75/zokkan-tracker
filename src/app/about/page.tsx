import { Code, Database, HardDrive, type LucideIcon, Smartphone, Wrench } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { PageHero } from '@/components/layout/PageHero';
import { PageMain } from '@/components/layout/PageMain';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { buttonClasses } from '@/components/ui/Button';
import type { IconTone } from '@/components/ui/IconBadge';

export const metadata: Metadata = {
  title: 'このアプリについて | 続刊トラッカー',
};

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-blue-800 underline underline-offset-2" rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

type SectionProps = {
  id: string;
  title: string;
  Icon: LucideIcon;
  tone: IconTone;
  children: ReactNode;
};

function Section({ id, title, Icon, tone, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-gray-300 bg-white p-5 sm:p-6">
      <SectionHeading id={id} title={title} Icon={Icon} tone={tone} />
      <div className="mt-4 flex flex-col gap-3 leading-relaxed text-gray-800">{children}</div>
    </section>
  );
}

// このアプリについて（データの出どころ・ライセンス・保存の仕方）
export default function AboutPage() {
  return (
    <PageMain>
      <PageHero title="このアプリについて">
        <p>
          続刊トラッカーは、集めている漫画の次の巻の発売日を追いかけて、買い忘れと二重買いを防ぐための Web
          アプリです。無料で、広告もありません。
        </p>
      </PageHero>

      <div className="mt-10 flex flex-col gap-5">
        <Section id="data-source" title="書誌データの出どころ" Icon={Database} tone="amber">
          <p>
            タイトル・著者・出版社・巻数・発売日などの書誌データは、
            <ExternalLink href="https://ndlsearch.ndl.go.jp/">国立国会図書館サーチ</ExternalLink>の API
            から取得しています。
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
          <p>
            このアプリは国立国会図書館などの公式のサービスではなく、各機関がこのアプリを推奨しているものでもありません。表紙の画像は表示していません。
          </p>
        </Section>

        <Section id="modification" title="書誌データの加工について" Icon={Wrench} tone="blue">
          <p>
            このアプリは、取得した書誌データに次の加工をしてから表示しています。そのため、表示されるタイトルや著者名、巻のまとまりは、
            <ExternalLink href="https://ndlsearch.ndl.go.jp/">国立国会図書館サーチ</ExternalLink>
            の元のデータと異なる場合があります。元のデータは国立国会図書館サーチでご確認ください。
          </p>

          <h3 className="mt-2 font-bold text-gray-900">選び出し（表示しないデータ）</h3>
          <ul className="list-disc pl-5">
            <li>資料種別が「図書」のデータだけを検索しています。検索ごとに取得するのは最大 500 件です。</li>
            <li>
              漫画以外（小説・画集・ムック・雑誌など）は表示しません。漫画かどうかは分類（NDLC の Y84、NDC の
              726.1）で判断し、分類のない近刊のデータはレーベル名で判断しています。
            </li>
            <li>日本以外で出版された版（翻訳版）は表示しません。出版国のデータで判断しています。</li>
            <li>
              ISBN のないデータと、巻数を読み取れないデータ（「上」「下」の巻、画集、ファンブックなど）は表示しません。
            </li>
          </ul>

          <h3 className="mt-2 font-bold text-gray-900">表記の変更</h3>
          <ul className="list-disc pl-5">
            <li>全角の英数字・記号を半角にそろえています（「～」は除く）。</li>
            <li>
              タイトルの末尾などにある巻数（「VOL.10」「巻114」「（2）」など）を取り除き、シリーズ名として表示しています。
            </li>
            <li>
              著者名は、区切りの記号・空白・生没年を取り除いてそろえています（例：「尾田, 栄一郎,
              1975-」→「尾田栄一郎」）。著者が複数いる場合は最初の1人だけを表示しています。
            </li>
            <li>発売日は、データにある精度（年・月・日）のまま表示しています。</li>
          </ul>

          <h3 className="mt-2 font-bold text-gray-900">まとめ方</h3>
          <ul className="list-disc pl-5">
            <li>
              タイトルと最初の著者が同じデータを、ひとつのシリーズにまとめています。その際、空白・記号（「:」「～」「・」など）・かっこ書きの読み方・全角半角の違いは無視しています。
            </li>
            <li>同じ ISBN のデータが複数の提供元にある場合は、1冊にまとめ、発売日の精度が高い方を使っています。</li>
            <li>「特装版」「限定版」などの言葉や、巻数のあとの文字がある巻は、通常版とは別の版として扱っています。</li>
          </ul>

          <h3 className="mt-2 font-bold text-gray-900">このアプリ独自の判断</h3>
          <ul className="list-disc pl-5">
            <li>
              「次の巻」「発売済み・未購入」「30日以内に発売」などの表示は、書誌データと、お使いのブラウザに保存した持っている巻の記録から、このアプリが判断したものです。月までしか分からない発売日は、その月の末日として扱っています。
            </li>
          </ul>
        </Section>

        <Section id="storage" title="本棚のデータの保存の仕方" Icon={HardDrive} tone="emerald">
          <p>
            本棚に登録したシリーズと、持っている巻の記録は、お使いのブラウザの中（IndexedDB）にだけ保存します。サーバーには保存せず、アカウントも作りません。
          </p>
          <ul className="list-disc pl-5">
            <li>別のブラウザや別の端末では、本棚は空の状態から始まります。</li>
            <li>ブラウザの設定で「サイトのデータ」を消すと、本棚も消えます。</li>
            <li>Safari では、しばらくこのサイトを開かないと、ブラウザがデータを消すことがあります。</li>
            <li>
              本棚の画面の「バックアップ」から、本棚をファイルに書き出せます。書き出したファイルを読み込むと、別の端末やブラウザでも本棚を戻せます。ファイルはお使いの端末に保存され、サーバーには送りません。
            </li>
          </ul>
          <p>
            サーバーに送るのは、検索するときの検索語と、最新巻を調べるときの本棚のシリーズの識別子（タイトルと著者）だけです。これらは国立国会図書館サーチに問い合わせるためだけに使います。同じ検索を速くするため、検索語ごとの結果を最大6時間サーバーのメモリに一時的に置きますが、誰が検索したか、誰の本棚かは記録しません。持っている巻の記録は送りません。
          </p>
        </Section>

        <Section id="home-screen" title="ホーム画面に追加する" Icon={Smartphone} tone="blue">
          <p>
            スマートフォンのホーム画面に追加すると、アプリのように開けます。iPhone・iPad では、Safari の共有ボタンから「ホーム画面に追加」を選んでください。
          </p>
          <ul className="list-disc pl-5">
            <li>
              iPhone・iPad の Safari は、しばらく開かないサイトのデータを消すことがあります。ホーム画面に追加したアイコンから開けば、本棚が消えにくくなります。
            </li>
            <li>
              iPhone・iPad では、Safari とホーム画面のアイコンで本棚が別々に保存されます。Safari で作った本棚は、本棚の画面の「バックアップ」で書き出し、ホーム画面のアイコンから開いて読み込むと移せます。
            </li>
          </ul>
        </Section>

        <Section id="source-code" title="ソースコード" Icon={Code} tone="violet">
          <p>
            このアプリのソースコードは
            <ExternalLink href="https://github.com/s1ros75/zokkan-tracker">GitHub</ExternalLink>
            で公開しています。
          </p>
        </Section>
      </div>

      <p className="mt-10 text-center">
        <Link href="/" className={buttonClasses('secondary')}>
          ホーム（発売予定）へ
        </Link>
      </p>
    </PageMain>
  );
}
