import { ArrowLeft, BookOpen, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Compact, Harakat, Meta, Row, SectionHead, Thumb } from "@/components/site/ui";
import { VideoPlayer } from "@/components/site/video";
import { formatDate, youtubeId } from "@/lib/arabic";
import { activeAnnouncements, categoryCounts, getSettings, listPosts, photoAlbums, postHref } from "@/lib/queries";

export const revalidate = 3600;

/** أعداد المواد المنشورة فعلاً، تُحسب من قاعدة البيانات */
const STATS = [["news", "الأخبار"], ["lectures", "المحاضرات"], ["articles", "المقالات"], ["seminars", "الندوات"], ["treatments", "معالجات لغوية"], ["videos", "المرئيات"]] as const;

export default async function Home() {
  const [s, notices, news, articles, treatments, lectures, seminars, events, africa, africaTag, issues, videos, albums, counts] = await Promise.all([
    getSettings(), activeAnnouncements(), listPosts({ section: "activities", limit: 8 }), listPosts({ category: "articles", limit: 5 }), listPosts({ category: "treatments", limit: 4 }),
    listPosts({ category: "lectures", limit: 4 }), listPosts({ category: "seminars", limit: 4 }), listPosts({ category: "events", limit: 6 }),
    listPosts({ category: "africa", limit: 2 }), listPosts({ tag: "إفريقيا", limit: 8 }), listPosts({ category: "library", q: "مجلة اللسان", limit: 4 }),
    listPosts({ category: "videos", limit: 5 }), photoAlbums(6), categoryCounts(),
  ]);
  const [lead, featured, ...restNews] = news;
  const moreNews = restNews.slice(0, 4);
  const africaPosts = [...africa, ...africaTag.filter((p) => !africa.some((a) => a.id === p.id) && !news.slice(0, 5).some((n) => n.id === p.id))].slice(0, 4);
  const photos = albums.flatMap((a) => a.images.slice(0, 3).map((i) => ({ ...i, album: a }))).slice(0, 7);
  const [video, ...moreVideos] = videos;
  const now = Date.now();

  return (
    <>
      <section className="grid bg-forest text-white lg:min-h-[38rem] lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col justify-center px-[1.125rem] pt-5 pb-7 lg:py-16 lg:ps-[max(1.125rem,calc((100vw-80rem)/2))] lg:pe-14">
          <h1 className="font-serif font-bold [--letters:#fff] [--marks:var(--color-sun)]">
            <Harakat text="مَجْلِسُ اللِّسَانِ العَرَبِيِّ" className="text-[clamp(2.6rem,12.4vw,5rem)] leading-[1.7] lg:text-[clamp(3rem,5.4vw,5.2rem)]" />
            <span className="block text-2xl font-normal text-white/90 lg:mt-1 lg:text-3xl">بموريتانيا</span>
          </h1>
          <p className="mt-2 max-w-xl text-lg leading-relaxed text-white/90 lg:mt-5 lg:text-xl">{s.tagline}</p>
          <form action="/search" role="search" className="mt-5 flex max-w-xl gap-2 lg:mt-8">
            <label className="grow"><span className="sr-only">كلمة البحث</span><input name="q" type="search" required placeholder="ابحث في مواد المجلس" className="field min-h-13" /></label>
            <button className="btn min-h-13 bg-sun text-forest hover:bg-white"><Search aria-hidden size={19} />ابحث</button>
          </form>
          <p className="mt-5 max-lg:hidden"><Link href="/council" className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-sun decoration-2 underline-offset-8">تعرّف على المجلس<ArrowLeft aria-hidden size={18} /></Link></p>
        </div>
        {lead && (
          <article className="group relative flex flex-col justify-end overflow-hidden max-lg:aspect-[4/3.6] sm:max-lg:aspect-video">
            <Thumb post={lead} priority sizes="(min-width:1024px) 54vw, 100vw" className="!absolute inset-0 !rounded-none" />
            <div className="relative bg-linear-to-t from-forest via-forest/85 to-transparent px-[1.125rem] pt-24 pb-6 lg:px-10 lg:pt-32 lg:pb-10">
              <h2 className="max-w-2xl font-serif text-2xl leading-relaxed font-bold lg:text-3xl lg:leading-relaxed"><Link href={postHref(lead)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{lead.title}</Link></h2>
              <Meta post={lead} showCategory />
            </div>
          </article>
        )}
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

      <nav aria-label="محتوى الموقع بالأرقام" className="wrap py-5 lg:py-8">
        <ul className="grid grid-cols-3 lg:grid-cols-6">
          {STATS.map(([slug, name]) => (
            <li key={slug} className="border-line max-lg:nth-[n+4]:border-t max-lg:not-nth-[3n+1]:border-s lg:not-first:border-s"><Link href={`/${slug}`} className="group flex flex-col items-center py-3 text-center hover:text-leaf"><span className="font-serif text-4xl leading-tight font-bold text-leaf lg:text-5xl lg:leading-tight">{counts.get(slug) ?? 0}</span><span className="font-semibold underline-offset-8 group-hover:underline">{name}</span></Link></li>
          ))}
        </ul>
      </nav>

      <section className="band bg-mist">
        <div className="wrap">
          <SectionHead title="آخر الأخبار" href="/activities" more="كل النشاطات" />
          <div className="grid gap-x-12 lg:grid-cols-[1.25fr_1fr]">
            {featured && (
              <article className="group relative max-lg:pb-4">
                <Thumb post={featured} sizes="(min-width:1024px) 44rem, 94vw" className="aspect-[16/10]" />
                <h3 className="mt-3 font-serif text-xl leading-relaxed font-bold lg:mt-5 lg:text-3xl lg:leading-relaxed"><Link href={postHref(featured)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{featured.title}</Link></h3>
                <p className="mt-1 line-clamp-2 text-soft max-sm:hidden lg:text-lg">{featured.excerpt}</p>
                <div className="mt-1"><Meta post={featured} /></div>
              </article>
            )}
            <ul className="divide-y divide-line max-lg:border-t max-lg:border-line">{moreNews.map((p) => <Compact key={p.id} post={p} className="lg:first:pt-0" />)}</ul>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16" aria-label="التعريف بالمجلس">
        <div>
          <p className="font-serif text-xl leading-loose md:text-[1.75rem] md:leading-[2]">{s.intro}</p>
          <p className="mt-6 flex flex-wrap gap-3"><Link href="/council/about" className="btn">أهداف المجلس وأنشطته</Link><Link href="/council/texts" className="btn btn-quiet">النظام الأساسي</Link></p>
        </div>
        <div className="space-y-5 lg:space-y-8 lg:pt-2">
          <div><h2 className="font-serif text-3xl font-bold"><Harakat text="رِسالَتُنا" /></h2><p className="mt-1 text-lg">{s.mission}</p></div>
          <div><h2 className="font-serif text-3xl font-bold"><Harakat text="رُؤْيَتُنا" /></h2><p className="mt-1 text-lg">{s.vision}</p></div>
          <p className="border-t border-line pt-5 text-soft">تأسس المجلس في 9 رجب 1438هـ، الموافق 7 إبريل 2017.</p>
        </div>
      </section>

      <section className="wrap band grid gap-10 border-t border-line lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <div>
          <SectionHead title="من المقالات" href="/articles" more="كل المقالات" />
          {articles.map((p, i) => <div key={p.id} className={i > 2 ? "max-sm:hidden" : ""}><Row post={p} /></div>)}
        </div>
        <div>
          <SectionHead title="معالجات لغوية" href="/treatments" more="الكل" />
          <ul className="rail sm:space-y-4">
            {treatments.map((p) => (
              <li key={p.id} className="group relative rounded-[3px] bg-mist p-5">
                <h3 className="font-serif text-xl leading-relaxed font-bold"><Link href={postHref(p)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3>
                <p className="mt-1 line-clamp-3 text-soft">{p.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band border-t border-line">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
          {([["المحاضرات", "/lectures", lectures], ["الندوات", "/seminars", seminars]] as const).map(([title, href, items]) => (
            <div key={href}>
              <SectionHead title={title} href={href} />
              <ul className="divide-y divide-line border-t border-line">{items.map((p, i) => <Compact key={p.id} post={p} className={i > 2 ? "max-sm:hidden" : ""} />)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="band bg-leaf text-white">
        <div className="wrap grid gap-7 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-africa text-4xl leading-[1.7] font-bold md:text-6xl md:leading-[1.7]">العربية في إفريقيا</h2>
            <p className="mt-2 text-lg text-white/90">من أهداف المجلس استكشاف العلائق وتوثيقها فيما بين اللسان العربي واللغات الإفريقية، ودعم البحث في التراث الإفريقي المخطوط بالحرف العربي.</p>
            <Link href="/africa" className="btn mt-6 bg-sun text-forest hover:bg-white">تصفّح القسم</Link>
          </div>
          <div>
            {africaPosts.map((p) => (
              <article key={p.id} className="group relative border-t border-white/30 py-4 lg:py-6 lg:first:border-0 lg:first:pt-0">
                <h3 className="font-serif text-xl leading-relaxed font-bold sm:text-2xl sm:leading-relaxed"><Link href={postHref(p)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3>
                <p className="mt-1 line-clamp-2 text-white/90 max-sm:hidden">{p.excerpt}</p><div className="mt-2"><Meta post={p} showCategory /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap band">
        <SectionHead title="الفعاليات والمؤتمرات" href="/events" />
        <ol className="grid gap-x-12 md:grid-cols-2">
          {events.map((p, i) => {
            const [day, month, year] = formatDate(p.publishedAt).split(/\s+/);
            return (
              <li key={p.id} className={`group relative flex gap-4 border-t border-line py-4 sm:gap-5 sm:py-5 ${i > 3 ? "max-sm:hidden" : ""}`}>
                <time dateTime={p.publishedAt.toISOString()} className="w-20 shrink-0 text-center leading-tight"><span className="block font-serif text-4xl font-bold text-leaf">{day}</span><span className="text-sm">{month} {year}</span></time>
                <h3 className="font-serif text-xl leading-relaxed font-bold"><Link href={postHref(p)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{p.title}</Link></h3>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="band bg-mist">
        <div className="wrap grid items-center gap-7 md:grid-cols-[auto_1fr] md:gap-16">
          <Link href="/magazine" className="mx-auto block w-44 shadow-[0_24px_48px_-16px_rgb(7_51_31/.5)] transition-transform hover:-translate-y-1 md:w-72"><Image src="/brand/magazine-6.webp" alt="غلاف العدد السادس من مجلة اللسان، 1445هـ/2023" width={922} height={1200} sizes="18rem" /></Link>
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
        <section className="band bg-forest text-white">
          <div className="wrap">
            <SectionHead title="المرئيات والتسجيلات" href="/multimedia" more="كل الوسائط" />
            <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
              <div><VideoPlayer id={youtubeId(video.videoUrl)!} title={video.title} cover={video.coverUrl} /><h3 className="mt-4 font-serif text-2xl leading-relaxed font-bold"><Link href={postHref(video)} className="hover:underline">{video.title}</Link></h3></div>
              <ul className="rail sm:space-y-5">
                {moreVideos.map((p) => (
                  <li key={p.id} className="group relative gap-4 sm:grid sm:grid-cols-[10rem_1fr] sm:items-center"><Thumb post={p} sizes="(min-width:640px) 10rem, 75vw" className="aspect-video" /><h3 className="font-serif text-lg max-sm:mt-2 leading-relaxed"><Link href={postHref(p)} className="line-clamp-3 after:absolute after:inset-0 group-hover:underline underline-offset-8">{p.title}</Link></h3></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="wrap band">
        <SectionHead title="معرض الصور" href="/photos" more="كل الألبومات" />
        <ul className="grid auto-rows-[7rem] grid-cols-2 gap-2 md:auto-rows-[13rem] md:grid-cols-4">
          {photos.map((ph, i) => (
            <li key={ph.id} className={i === 0 ? "col-span-2 row-span-2" : i > 4 ? "max-md:hidden" : ""}>
              <Link href={postHref(ph.album)} className="group relative block size-full overflow-hidden rounded-[3px] bg-mist"><Image src={ph.url} alt={`من ألبوم: ${ph.album.title}`} fill sizes={i === 0 ? "(min-width:768px) 38rem, 94vw" : "(min-width:768px) 19rem, 47vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line">
        <div className="wrap grid lg:grid-cols-2">
          <div className="py-9 lg:border-e lg:border-line lg:py-20 lg:pe-16">
            <h2 className="font-serif text-3xl font-bold lg:text-4xl">المعجم</h2>
            <p className="mt-2 text-lg text-soft">مداخل مستخلصة من المعالجات اللغوية التي نشرها المجلس.</p>
            <form action="/lexicon" role="search" className="mt-6 flex max-w-md gap-2"><label className="grow"><span className="sr-only">ابحث عن كلمة في المعجم</span><input name="q" type="search" placeholder="كلمة أو جذر" className="field" /></label><button className="btn">ابحث</button></form>
          </div>
          <div className="border-t border-line py-9 lg:border-0 lg:py-20 lg:ps-16">
            <h2 className="font-serif text-3xl font-bold lg:text-4xl">المكتبة</h2>
            <p className="mt-2 text-lg text-soft">كتب ومجلات ومعاجم مصطلحات متاحة للقراءة.</p>
            <Link href="/library" className="btn mt-6">تصفّح المكتبة</Link>
          </div>
        </div>
      </section>
    </>
  );
}
