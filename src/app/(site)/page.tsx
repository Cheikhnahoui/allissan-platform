import { ArrowLeft, BookOpen, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card, DateText, Harakat, Meta, Row, SectionHead, Thumb } from "@/components/site/ui";
import { VideoPlayer } from "@/components/site/video";
import { formatDate, youtubeId } from "@/lib/arabic";
import { activeAnnouncements, getSettings, listPosts, photoAlbums, postHref } from "@/lib/queries";

export const revalidate = 3600;

export default async function Home() {
  const [s, notices, news, articles, treatments, lectures, seminars, events, africa, africaTag, issues, videos, albums] = await Promise.all([
    getSettings(), activeAnnouncements(), listPosts({ section: "activities", limit: 8 }), listPosts({ category: "articles", limit: 5 }), listPosts({ category: "treatments", limit: 4 }),
    listPosts({ category: "lectures", limit: 4 }), listPosts({ category: "seminars", limit: 4 }), listPosts({ category: "events", limit: 6 }),
    listPosts({ category: "africa", limit: 2 }), listPosts({ tag: "إفريقيا", limit: 8 }), listPosts({ category: "library", q: "مجلة اللسان", limit: 4 }),
    listPosts({ category: "videos", limit: 5 }), photoAlbums(6),
  ]);
  const [lead, ...restNews] = news;
  const africaPosts = [...africa, ...africaTag.filter((p) => !africa.some((a) => a.id === p.id) && !news.slice(0, 5).some((n) => n.id === p.id))].slice(0, 4);
  const photos = albums.flatMap((a) => a.images.slice(0, 3).map((i) => ({ ...i, album: a }))).slice(0, 7);
  const [video, ...moreVideos] = videos;
  const now = Date.now();

  return (
    <>
      <section className="overflow-hidden bg-forest text-white">
        <div className="wrap grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-16">
          <div>
            <h1 className="font-serif font-bold [--letters:#fff] [--marks:var(--color-sun)]">
              <Harakat text="مَجْلِسُ اللِّسَانِ العَرَبِيِّ" className="text-[clamp(2.9rem,8.2vw,5.6rem)] leading-[1.75]" />
              <span className="mt-1 block text-3xl font-normal text-white/90">بموريتانيا</span>
            </h1>
            <p className="mt-5 max-w-xl text-xl leading-relaxed text-white/90">{s.tagline}</p>
            <form action="/search" role="search" className="mt-8 flex max-w-xl gap-2">
              <label className="grow"><span className="sr-only">كلمة البحث</span><input name="q" type="search" required placeholder="ابحث في المقالات والأخبار والمحاضرات" className="field min-h-13" /></label>
              <button className="btn min-h-13 bg-sun text-forest hover:bg-white"><Search aria-hidden size={19} />ابحث</button>
            </form>
            <p className="mt-5"><Link href="/council" className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-sun decoration-2 underline-offset-8">تعرّف على المجلس<ArrowLeft aria-hidden size={18} /></Link></p>
          </div>
          {lead && (
            <article className="group relative">
              <Thumb post={lead} priority sizes="(min-width:1024px) 34rem, 94vw" className="aspect-[4/3]" />
              <div className="relative z-10 -mt-14 me-6 bg-white p-5 text-ink sm:me-14">
                <h2 className="font-serif text-2xl leading-relaxed font-bold"><Link href={postHref(lead)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{lead.title}</Link></h2>
                <Meta post={lead} />
              </div>
            </article>
          )}
        </div>
      </section>

      {notices.length > 0 && (
        <section aria-label="الإعلانات" className="bg-sun text-forest">
          <ul className="wrap divide-y divide-forest/20 py-2 md:flex md:divide-x md:divide-y-0">
            {notices.slice(0, 3).map((n) => (
              <li key={n.id} className="flex-1 py-3 md:px-6 md:first:ps-0">
                <Link href={n.url || "/announcements"} className="font-bold underline-offset-4 hover:underline">{n.title}</Link>
                {(n.details || n.endsAt) && <p className="text-sm">{n.details}{n.endsAt && n.endsAt.getTime() < now && " (انتهت الفعالية)"}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap grid gap-10 py-16 lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:py-24" aria-label="التعريف بالمجلس">
        <div>
          <p className="font-serif text-2xl leading-loose md:text-[1.75rem] md:leading-[2]">{s.intro}</p>
          <p className="mt-6 flex flex-wrap gap-3"><Link href="/council/about" className="btn">أهداف المجلس وأنشطته</Link><Link href="/council/texts" className="btn btn-quiet">النظام الأساسي</Link></p>
        </div>
        <div className="space-y-8 lg:pt-2">
          <div><h2 className="font-serif text-3xl font-bold"><Harakat text="رِسالَتُنا" /></h2><p className="mt-1 text-lg">{s.mission}</p></div>
          <div><h2 className="font-serif text-3xl font-bold"><Harakat text="رُؤْيَتُنا" /></h2><p className="mt-1 text-lg">{s.vision}</p></div>
          <p className="border-t border-line pt-5 text-soft">تأسس المجلس في 9 رجب 1438هـ، الموافق 7 إبريل 2017.</p>
        </div>
      </section>

      <section className="bg-mist py-16 lg:py-24">
        <div className="wrap">
          <SectionHead title="آخر الأخبار" href="/activities" more="كل النشاطات" />
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{restNews.slice(0, 6).map((p) => <Card key={p.id} post={p} />)}</div>
        </div>
      </section>

      <section className="wrap grid gap-14 py-16 lg:grid-cols-[1.6fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <SectionHead title="من المقالات" href="/articles" more="كل المقالات" />
          {articles.map((p) => <Row key={p.id} post={p} />)}
        </div>
        <div>
          <SectionHead title="معالجات لغوية" href="/treatments" more="الكل" />
          <ul className="space-y-4">
            {treatments.map((p) => (
              <li key={p.id} className="group relative rounded-[3px] bg-mist p-5">
                <h3 className="font-serif text-xl leading-relaxed font-bold"><Link href={postHref(p)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3>
                <p className="mt-1 line-clamp-3 text-soft">{p.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line py-16 lg:py-24">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-16">
          {([["المحاضرات", "/lectures", lectures], ["الندوات", "/seminars", seminars]] as const).map(([title, href, items]) => (
            <div key={href}>
              <SectionHead title={title} href={href} />
              <ul>
                {items.map((p) => (
                  <li key={p.id} className="group relative grid grid-cols-[7rem_1fr] items-start gap-5 border-t border-line py-5 sm:grid-cols-[9rem_1fr]">
                    <Thumb post={p} sizes="9rem" className="aspect-[4/3]" />
                    <div><h3 className="font-serif text-lg leading-relaxed font-bold sm:text-xl"><Link href={postHref(p)} className="line-clamp-3 after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3><DateText date={p.publishedAt} className="text-sm text-soft" /></div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-leaf py-16 text-white lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-africa text-5xl leading-[1.7] font-bold md:text-6xl md:leading-[1.7]">العربية في إفريقيا</h2>
            <p className="mt-2 text-lg text-white/90">من أهداف المجلس استكشاف العلائق وتوثيقها فيما بين اللسان العربي واللغات الإفريقية، ودعم البحث في التراث الإفريقي المخطوط بالحرف العربي.</p>
            <Link href="/africa" className="btn mt-6 bg-sun text-forest hover:bg-white">تصفّح القسم</Link>
          </div>
          <div>
            {africaPosts.map((p) => (
              <article key={p.id} className="group relative border-t border-white/30 py-6 first:border-0 first:pt-0">
                <h3 className="font-serif text-2xl leading-relaxed font-bold"><Link href={postHref(p)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3>
                <p className="mt-1 line-clamp-2 text-white/90">{p.excerpt}</p><div className="mt-2"><Meta post={p} showCategory /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-16 lg:py-24">
        <SectionHead title="الفعاليات والمؤتمرات" href="/events" />
        <ol className="grid gap-x-12 md:grid-cols-2">
          {events.map((p) => {
            const [day, month, year] = formatDate(p.publishedAt).split(/\s+/);
            return (
              <li key={p.id} className="group relative flex gap-5 border-t border-line py-5">
                <time dateTime={p.publishedAt.toISOString()} className="w-20 shrink-0 text-center leading-tight"><span className="block font-serif text-4xl font-bold text-leaf">{day}</span><span className="text-sm">{month} {year}</span></time>
                <h3 className="font-serif text-xl leading-relaxed font-bold"><Link href={postHref(p)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="bg-mist py-16 lg:py-24">
        <div className="wrap grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-16">
          <Link href="/magazine" className="mx-auto block w-64 shadow-[0_24px_48px_-16px_rgb(7_51_31/.5)] transition-transform hover:-translate-y-1 md:w-72"><Image src="/brand/magazine-6.webp" alt="غلاف العدد السادس من مجلة اللسان، 1445هـ/2023" width={922} height={1200} sizes="18rem" /></Link>
          <div>
            <SectionHead title="مجلة اللسان">حولية علمية محكّمة يصدرها المجلس.</SectionHead>
            <ul className="mb-6 border-b border-line">
              {issues.filter((i) => i.documentUrl).map((i) => (
                <li key={i.id} className="border-t border-line"><a href={i.documentUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 text-lg font-semibold hover:text-leaf"><BookOpen aria-hidden size={20} className="text-leaf" />{i.title}<span className="ms-auto text-sm font-normal text-soft">قراءة</span></a></li>
              ))}
            </ul>
            <Link href="/magazine" className="btn">أعداد المجلة وأخبارها</Link>
          </div>
        </div>
      </section>

      {video && (
        <section className="bg-forest py-16 text-white lg:py-24">
          <div className="wrap">
            <SectionHead title="المرئيات والتسجيلات" href="/multimedia" more="كل الوسائط" />
            <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
              <div><VideoPlayer id={youtubeId(video.videoUrl)!} title={video.title} cover={video.coverUrl} /><h3 className="mt-4 font-serif text-2xl leading-relaxed font-bold"><Link href={postHref(video)} className="hover:underline">{video.title}</Link></h3></div>
              <ul className="space-y-5">
                {moreVideos.map((p) => (
                  <li key={p.id} className="group relative grid grid-cols-[8rem_1fr] items-center gap-4"><Thumb post={p} sizes="8rem" className="aspect-video" /><h3 className="font-serif text-lg leading-relaxed"><Link href={postHref(p)} className="line-clamp-3 after:absolute after:inset-0 group-hover:underline underline-offset-8">{p.title}</Link></h3></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="wrap py-16 lg:py-24">
        <SectionHead title="معرض الصور" href="/photos" more="كل الألبومات" />
        <ul className="grid auto-rows-[10rem] grid-cols-2 gap-2 md:auto-rows-[13rem] md:grid-cols-4">
          {photos.map((ph, i) => (
            <li key={ph.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
              <Link href={postHref(ph.album)} className="group relative block size-full overflow-hidden rounded-[3px] bg-mist"><Image src={ph.url} alt={`من ألبوم: ${ph.album.title}`} fill sizes={i === 0 ? "(min-width:768px) 38rem, 94vw" : "(min-width:768px) 19rem, 47vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line">
        <div className="wrap grid lg:grid-cols-2">
          <div className="py-14 lg:border-e lg:border-line lg:py-20 lg:pe-16">
            <h2 className="font-serif text-4xl font-bold">المعجم</h2>
            <p className="mt-2 text-lg text-soft">مداخل مستخلصة من المعالجات اللغوية التي نشرها المجلس.</p>
            <form action="/lexicon" role="search" className="mt-6 flex max-w-md gap-2"><label className="grow"><span className="sr-only">ابحث عن كلمة في المعجم</span><input name="q" type="search" placeholder="كلمة أو جذر" className="field" /></label><button className="btn">ابحث</button></form>
          </div>
          <div className="border-t border-line py-14 lg:border-0 lg:py-20 lg:ps-16">
            <h2 className="font-serif text-4xl font-bold">المكتبة</h2>
            <p className="mt-2 text-lg text-soft">كتب ومجلات ومعاجم مصطلحات متاحة للقراءة.</p>
            <Link href="/library" className="btn mt-6">تصفّح المكتبة</Link>
          </div>
        </div>
      </section>
    </>
  );
}
