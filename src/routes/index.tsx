import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useLenis } from "@/hooks/useLenis";
import FlowerScene, {
  defaultFlowerState,
  type FlowerState,
} from "@/components/FlowerScene";
import FallingPetals from "@/components/FallingPetals";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "THE BALANCE — منتجع وسبا فاخر" },
      {
        name: "description",
        content:
          "توازنكِ يبدأ من هنا. تجربة عناية فاخرة وسبا تُعيد لكِ هدوءكِ في THE BALANCE Wellness & Spa.",
      },
      { property: "og:title", content: "THE BALANCE — Wellness & Spa" },
      {
        property: "og:description",
        content: "تجربة عناية فاخرة وسبا تُعيد لكِ توازنكِ وهدوءكِ.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  useLenis();
  const flowerRef = useRef<FlowerState>({ ...defaultFlowerState });
  const [navScrolled, setNavScrolled] = useState(false);

  // Scroll-linked flower state — runs on rAF, no React re-renders.
  useEffect(() => {
    let raf = 0;
    const sections = [
      // [progressStart, progressEnd, state]
      { x: 0, y: 0, scale: 0.0, rotX: 0, rotY: 0, glow: 0, cameraZ: 5 },
      { x: 0, y: 0, scale: 1.1, rotX: 0, rotY: 0, glow: 0.25, cameraZ: 4 },
      { x: 0, y: 0, scale: 1.15, rotX: 0, rotY: 0, glow: 0.3, cameraZ: 4 }, // hero — gentle glow
      { x: 0, y: 0, scale: 2.4, rotX: 0.2, rotY: 0, glow: 0.55, cameraZ: 2.2 }, // zoom — glow ok
      { x: -0.55, y: 0.0, scale: 0.9, rotX: 0, rotY: 0.4, glow: 0.0, cameraZ: 4 }, // about — dim
      { x: 0.55, y: 0, scale: 0.9, rotX: 0, rotY: -0.4, glow: 0.0, cameraZ: 4 }, // services — dim
      { x: -0.45, y: 0, scale: 0.85, rotX: 0.1, rotY: 0.4, glow: 0.0, cameraZ: 4 }, // packages
      { x: 0.45, y: 0, scale: 0.85, rotX: 0.05, rotY: -0.3, glow: 0.0, cameraZ: 4 }, // why us
      { x: -0.55, y: 0, scale: 0.9, rotX: 0.1, rotY: 0.4, glow: 0.0, cameraZ: 4 }, // stats — dim
      { x: 0, y: 0.0, scale: 1.0, rotX: 0, rotY: 0, glow: 0.0, cameraZ: 4 }, // testimonials — dim
      { x: 0.35, y: 0.1, scale: 1.0, rotX: 0.15, rotY: -0.3, glow: 0.0, cameraZ: 4 }, // faq — dim
      { x: 0, y: 0.05, scale: 1.2, rotX: 0, rotY: 0, glow: 0.0, cameraZ: 3.8 }, // contact — dim
    ];

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const ease = (t: number) => t * t * (3 - 2 * t);

    const tick = () => {
      const total = sections.length - 1;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const p = Math.max(0, Math.min(1, window.scrollY / Math.max(1, docH))) * total;
      const i = Math.min(Math.floor(p), total - 1);
      const f = ease(p - i);
      const a = sections[i];
      const b = sections[i + 1];

      flowerRef.current.x = lerp(a.x, b.x, f);
      flowerRef.current.y = lerp(a.y, b.y, f);
      flowerRef.current.scale = lerp(a.scale, b.scale, f);
      flowerRef.current.rotX = lerp(a.rotX, b.rotX, f);
      flowerRef.current.rotY = lerp(a.rotY, b.rotY, f);
      flowerRef.current.glow = lerp(a.glow, b.glow, f);
      flowerRef.current.cameraZ = lerp(a.cameraZ, b.cameraZ, f);
      flowerRef.current.openAmount = 1;
      flowerRef.current.opacity = 1;

      setNavScrolled(window.scrollY > 40);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Reveal-on-scroll for [data-reveal] elements (lightweight IO, no GSAP needed)
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen bg-atmosphere bg-grain text-cocoa">
      <style>{`
        [data-reveal]{opacity:0;transform:translateY(28px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
        [data-reveal].is-visible{opacity:1;transform:none}
        [data-reveal-delay="1"]{transition-delay:.08s}
        [data-reveal-delay="2"]{transition-delay:.16s}
        [data-reveal-delay="3"]{transition-delay:.24s}
        [data-reveal-delay="4"]{transition-delay:.32s}
      `}</style>

      <Nav scrolled={navScrolled} />
      <FlowerScene stateRef={flowerRef} />
      <FallingPetals />

      <main className="relative z-20">
        <IntroSection />
        <HeroSection />
        <ZoomSection />
        <AboutSection />
        <ServicesSection />
        <PackagesSection />
        <WhyUsSection />
        <StatsSection />
        <TestimonialSection />
        <FaqSection />
        <ContactSection />
        <Footer />
      </main>
    </div>
  );
}

/* ---------------- NAV ---------------- */

function Nav({ scrolled }: { scrolled: boolean }) {
  const links = [
    ["#top", "الرئيسية"],
    ["#about", "عن الصالون"],
    ["#services", "خدماتنا"],
    ["#packages", "الأسعار"],
    ["#testimonials", "آراء العميلات"],
    ["#contact", "تواصلي"],
  ];
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "py-3" : "py-6"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-500 ${
          scrolled ? "frost-strong rounded-full mx-4 md:mx-auto" : ""
        }`}
        style={{
          paddingTop: scrolled ? 10 : 0,
          paddingBottom: scrolled ? 10 : 0,
        }}
      >
        <a href="#top" className="flex items-center gap-3">
          <LogoMark className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-display text-lg tracking-[0.2em] text-cocoa">THE BALANCE</div>
            <div className="text-[10px] tracking-[0.4em] text-cocoa-soft">WELLNESS & SPA</div>
          </div>
        </a>
        <nav className="hidden items-center gap-9 md:flex">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="story-link text-sm tracking-wider text-cocoa/85 hover:text-cocoa"
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          href="#contact"
          className="hidden rounded-full px-5 py-2 text-xs tracking-widest text-white shadow-[0_10px_30px_-10px_rgba(183,110,80,0.55)] transition hover:opacity-95 bg-rose-gold md:inline-block"
        >
          احجزي موعدكِ
        </a>
      </div>
    </header>
  );
}

/* ---------------- LOGO ---------------- */

function LogoMark({ className = "" }: { className?: string }) {
  // 8-petal rose-gold mandala (SVG)
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#B76E50" />
          <stop offset="0.5" stopColor="#E8B89B" />
          <stop offset="1" stopColor="#F3D9C9" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="url(#rg)"
        strokeWidth="1.1"
        strokeLinecap="round"
        transform="translate(32 32)"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i} transform={`rotate(${(i * 360) / 8})`}>
            <path d="M0 -2 C 7 -10, 7 -22, 0 -28 C -7 -22, -7 -10, 0 -2 Z" />
          </g>
        ))}
        <circle r="3" fill="url(#rg)" stroke="none" />
      </g>
    </svg>
  );
}

/* ---------------- SECTIONS ---------------- */

function SectionShell({
  id,
  children,
  className = "",
  minH = "min-h-screen",
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  minH?: string;
}) {
  return (
    <section
      id={id}
      className={`relative ${minH} w-full px-6 py-24 md:px-12 ${className}`}
    >
      {children}
    </section>
  );
}

function GoldDivider() {
  return <div className="divider-gold mx-auto my-12 w-3/4 max-w-2xl" />;
}

function IntroSection() {
  return (
    <SectionShell id="top" className="flex items-center justify-center">
      <div className="text-center" data-reveal>
        <LogoMark className="mx-auto h-28 w-28 animate-float md:h-36 md:w-36" />
        <h1 className="font-display mt-8 text-5xl tracking-[0.3em] text-cocoa md:text-7xl">
          THE BALANCE
        </h1>
        <div className="mx-auto mt-4 h-px w-24 bg-rose-gold" />
        <p className="mt-4 text-xs tracking-[0.6em] text-cocoa-soft md:text-sm">
          WELLNESS · SPA · RITUAL
        </p>
        <p className="mt-10 text-sm tracking-widest text-cocoa-soft">انزلي لبدء رحلتكِ</p>
        <div className="mx-auto mt-3 h-12 w-px animate-pulse bg-gradient-to-b from-rose-deep/60 to-transparent" />
      </div>
    </SectionShell>
  );
}

function HeroSection() {
  return (
    <SectionShell className="flex items-center justify-center">
      <div className="relative mx-auto max-w-3xl text-center">
        <div className="frost-strong rounded-[2rem] px-8 py-14 md:px-14 md:py-20" data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">صالون نسائي · سبا · عناية فاخرة</p>
          <h2 className="font-display mt-6 text-5xl leading-[1.15] text-cocoa md:text-7xl">
            توازنكِ <span className="text-rose-gold">يبدأ</span> من هنا
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-loose text-cocoa-soft md:text-lg">
            تجربة عناية فاخرة تجمع بين السبا، خدمات البشرة، والاسترخاء — في
            صالونٍ نسائي خاص يُعيد لكِ هدوءكِ وتألّقكِ.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#contact"
              className="rounded-full px-8 py-3 text-sm tracking-widest text-white shadow-[0_18px_40px_-12px_rgba(183,110,80,0.6)] transition hover:-translate-y-0.5 hover:opacity-95 bg-rose-gold"
            >
              احجزي جلستكِ الآن
            </a>
            <a
              href="#services"
              className="story-link rounded-full border border-cocoa/15 bg-white/40 px-7 py-3 text-sm tracking-widest text-cocoa backdrop-blur"
            >
              تصفّحي خدماتنا
            </a>
          </div>
          <p className="mt-10 text-[11px] tracking-[0.35em] text-cocoa-soft">
            صالون نسائي متكامل للعناية والجمال · بيئة فاخرة وخصوصية تامة
          </p>
        </div>
      </div>
    </SectionShell>
  );
}

function ZoomSection() {
  return (
    <SectionShell className="flex items-center justify-center" minH="min-h-[80vh]">
      <div className="frost rounded-[2rem] px-10 py-12 text-center max-w-xl" data-reveal>
        <p className="text-xs tracking-[0.5em] text-rose-gold">ادخلي القلب</p>
        <h3 className="font-display mt-4 text-3xl leading-snug text-cocoa md:text-4xl">
          تنفّسي… ودعي كل بتلة تأخذكِ
          <br />
          إلى عمقٍ أهدأ.
        </h3>
      </div>
    </SectionShell>
  );
}

function AboutSection() {
  return (
    <SectionShell id="about" className="flex items-center">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 md:grid-cols-2">
        <div className="order-2 md:order-1" data-reveal>
          <div className="frost-strong rounded-[2rem] p-10 md:p-14">
            <p className="text-xs tracking-[0.5em] text-rose-gold">عن الصالون</p>
            <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-5xl">
              ملاذكِ الخاص للعناية
              <br /> والاسترخاء.
            </h3>
            <div className="divider-gold my-8 w-32" />
            <p className="text-base leading-loose text-cocoa-soft">
              THE BALANCE هو صالون وسبا نسائي فاخر مخصّص للسيدات فقط، يجمع
              تحت سقفٍ واحد خدمات العناية بالبشرة، الجسم، الشعر والاسترخاء —
              في أجواءٍ هادئة وخصوصيةٍ تامة تشعرين فيها بأنّكِ في عالمكِ الخاص.
            </p>
            <p className="mt-4 text-base leading-loose text-cocoa-soft">
              فريقنا من الخبيرات المعتمدات يستخدم منتجاتٍ عالمية فاخرة
              ليُقدّم لكِ تجربةً حسّية متكاملة من اللحظة الأولى.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-[11px] tracking-[0.3em] text-cocoa-soft">
              <span className="rounded-full border border-cocoa/15 bg-white/40 px-4 py-1.5">خصوصية تامة</span>
              <span className="rounded-full border border-cocoa/15 bg-white/40 px-4 py-1.5">خبيرات معتمدات</span>
              <span className="rounded-full border border-cocoa/15 bg-white/40 px-4 py-1.5">منتجات فاخرة</span>
            </div>
          </div>
        </div>
        <div className="order-1 md:order-2" data-reveal data-reveal-delay="2">
          <PhotoPlaceholder ratio="aspect-[4/5]" tone="rose" caption="ركن الاسترخاء" />
        </div>
      </div>
    </SectionShell>
  );
}

function PhotoPlaceholder({
  ratio = "aspect-[4/5]",
  tone = "rose",
  caption,
}: {
  ratio?: string;
  tone?: "rose" | "cream" | "cocoa";
  caption?: string;
}) {
  const bg =
    tone === "rose"
      ? "linear-gradient(135deg,#F3D9C9 0%,#E9BBB2 60%,#B76E50 130%)"
      : tone === "cream"
        ? "linear-gradient(135deg,#FBF6F2 0%,#F3D9C9 100%)"
        : "linear-gradient(135deg,#6B4541 0%,#B76E50 100%)";
  return (
    <div className={`relative ${ratio} w-full overflow-hidden rounded-[2rem] shadow-[0_30px_80px_-30px_rgba(107,69,65,0.4)]`}>
      <div className="absolute inset-0" style={{ background: bg, filter: "blur(0.4px)" }} />
      <div className="absolute inset-0 mix-blend-overlay opacity-50"
        style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.6), transparent 55%)" }} />
      <div className="absolute inset-0 ring-1 ring-inset ring-white/30" />
      {caption && (
        <span className="absolute bottom-4 right-4 rounded-full bg-white/40 px-4 py-1.5 text-[11px] tracking-[0.3em] text-cocoa backdrop-blur">
          {caption}
        </span>
      )}
    </div>
  );
}

function ServicesSection() {
  const services = [
    { name: "مساج استرخائي", desc: "لمسات تُذيب توتر يومكِ وتعيد لجسمكِ خفّته.", duration: "٦٠ دقيقة", price: "من ٢٥٠ ر.س", icon: <IconLeaf />,
      img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80" },
    { name: "عناية فاخرة بالبشرة (فيشل)", desc: "بروتوكول إشراق وتنقية مُصمّم لنوع بشرتكِ.", duration: "٤٥ دقيقة", price: "من ٢٠٠ ر.س", icon: <IconDrop />,
      img: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80" },
    { name: "حمّام مغربي ملكي", desc: "طقس تنقية شرقي أصيل بالصابون البلدي والأرغان.", duration: "٩٠ دقيقة", price: "من ٣٠٠ ر.س", icon: <IconStone />,
      img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80" },
    { name: "جلسات سبا واسترخاء", desc: "طقس متكامل من البداية للنهاية لاستعادة توازنكِ.", duration: "٧٥ دقيقة", price: "من ٢٨٠ ر.س", icon: <IconLotus />,
      img: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=80" },
    { name: "علاج بالزيوت العطرية (أروماثيرابي)", desc: "روائح تُوقظ الحواس وتُهدّئ الذهن.", duration: "٦٠ دقيقة", price: "من ٢٦٠ ر.س", icon: <IconFlask />,
      img: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80" },
    { name: "عناية بالأظافر (مانيكير وباديكير)", desc: "تفاصيل صغيرة تصنع لمعانكِ وأناقتكِ.", duration: "٥٠ دقيقة", price: "من ١٥٠ ر.س", icon: <IconSparkle />,
      img: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80" },
    { name: "مكياج احترافي", desc: "إطلالة مرسومة بعنايةٍ تليق بمناسبتكِ المميزة.", duration: "٦٠ دقيقة", price: "من ٣٥٠ ر.س", icon: <IconBrush />,
      img: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=900&q=80" },
    { name: "تسريحات شعر", desc: "تسريحات راقية لكل مناسبة بلمسةٍ أنيقة.", duration: "٤٥ دقيقة", price: "من ٢٠٠ ر.س", icon: <IconHair />,
      img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80" },
    { name: "قص وتصفيف الشعر", desc: "قصّات عصرية وتصفيف يُبرز جمال شعركِ.", duration: "٣٠ دقيقة", price: "من ١٢٠ ر.س", icon: <IconScissors />,
      img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80" },
  ];
  return (
    <SectionShell id="services">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 max-w-xl" data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">خدماتنا</p>
          <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-6xl">
            طقوس صُمِّمت لتدليلكِ.
          </h3>
          <p className="mt-5 text-cocoa-soft leading-loose">
            باقة متكاملة من خدمات العناية والجمال مصمّمة خصيصاً لكِ — بأيدي
            خبيراتٍ محترفات وأرقى المنتجات العالمية.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <article
              key={s.name}
              className="lift group relative overflow-hidden rounded-[1.5rem] shadow-[0_20px_50px_-20px_rgba(107,69,65,0.35)] ring-1 ring-white/40"
              data-reveal
              data-reveal-delay={(i % 3) + 1}
            >
              {/* Background image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                style={{ backgroundImage: `url('${s.img}')` }}
                aria-hidden
              />
              {/* Rose-gold/cream overlay, stronger at the bottom for legibility */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(251,246,242,0.25) 0%, rgba(243,217,201,0.55) 45%, rgba(107,69,65,0.85) 100%)",
                }}
                aria-hidden
              />
              {/* Content */}
              <div className="relative flex h-full min-h-[22rem] flex-col justify-between p-7 md:min-h-[24rem]">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-white/60 text-rose-deep backdrop-blur-md transition group-hover:scale-110">
                    {s.icon}
                  </div>
                  <span className="rounded-full border border-white/40 bg-white/30 px-3 py-1 text-[10px] tracking-[0.3em] text-white backdrop-blur">
                    ⏱ {s.duration}
                  </span>
                </div>
                <div className="mt-auto">
                  <h4 className="font-display text-2xl text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] md:text-[1.65rem]">
                    {s.name}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-white/90">{s.desc}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/25 pt-4">
                    <span className="text-xs tracking-[0.3em] text-white">{s.price}</span>
                    <a
                      href="#contact"
                      className="rounded-full bg-white/90 px-4 py-1.5 text-[11px] tracking-[0.3em] text-cocoa transition hover:bg-white"
                    >
                      احجزي
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function PackagesSection() {
  const packages = [
    {
      name: "باقة العروس",
      tag: "الأكثر طلباً",
      price: "١٤٩٠ ر.س",
      items: ["حمّام مغربي ملكي", "فيشل عروس مخصّص", "مساج استرخائي ٦٠ د", "مانيكير وباديكير فاخر"],
    },
    {
      name: "باقة الاسترخاء الكامل",
      tag: "ثلاث ساعات تدليل",
      price: "٨٩٠ ر.س",
      items: ["مساج أروماثيرابي ٧٥ د", "حمّام مغربي", "فيشل ترطيب عميق", "كوب شاي وراحة"],
    },
    {
      name: "باقة العناية الشهرية",
      tag: "اشتراك شهري",
      price: "٦٥٠ ر.س",
      items: ["جلستا فيشل شهرياً", "مانيكير وباديكير", "مساج استرخائي ٦٠ د", "خصم ١٥٪ على باقي الخدمات"],
    },
  ];
  return (
    <SectionShell id="packages">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 max-w-xl" data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">باقاتنا المميزة</p>
          <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-5xl">
            تجارب متكاملة بسعرٍ مميّز.
          </h3>
          <p className="mt-5 text-cocoa-soft leading-loose">
            باقات مدروسة تجمع أفضل خدماتنا في تجربة واحدة فاخرة، بأسعار خاصة.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((p, i) => (
            <article
              key={p.name}
              className={`frost-strong lift rounded-[1.5rem] p-8 ${i === 0 ? "ring-1 ring-rose-deep/30" : ""}`}
              data-reveal
              data-reveal-delay={i + 1}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-[0.3em] text-rose-gold">{p.tag}</span>
                <span className="h-px w-10 bg-rose-gold/50" />
              </div>
              <h4 className="font-display mt-4 text-3xl text-cocoa">{p.name}</h4>
              <div className="font-display mt-3 text-4xl text-rose-gold">{p.price}</div>
              <div className="divider-gold my-6 w-20" />
              <ul className="space-y-3 text-sm leading-loose text-cocoa-soft">
                {p.items.map((it) => (
                  <li key={it} className="flex items-start gap-3">
                    <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-rose-gold" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className="mt-8 inline-block w-full rounded-full px-6 py-3 text-center text-xs tracking-[0.3em] text-white shadow-[0_14px_30px_-12px_rgba(183,110,80,0.55)] transition hover:-translate-y-0.5 hover:opacity-95 bg-rose-gold"
              >
                احجزي الباقة
              </a>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function WhyUsSection() {
  const points = [
    { t: "أجواء فاخرة وهادئة", d: "موسيقى، عطور، وإضاءة مدروسة لراحتكِ.", icon: <IconLotus /> },
    { t: "خصوصية كاملة للسيدات", d: "صالون نسائي ١٠٠٪ — بيئة آمنة ومريحة.", icon: <IconDrop /> },
    { t: "خبيرات تجميل محترفات", d: "فريق معتمد بخبرة سنوات في عالم الجمال.", icon: <IconSparkle /> },
    { t: "منتجات عالمية فاخرة", d: "أرقى الماركات العالمية في كل خدمة.", icon: <IconFlask /> },
  ];
  return (
    <SectionShell id="why" minH="min-h-[80vh]" className="flex items-center">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-12 text-center" data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">لماذا تختاريننا</p>
          <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-5xl">
            تفاصيل صغيرة تصنع فرقاً كبيراً.
          </h3>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {points.map((p, i) => (
            <div
              key={p.t}
              className="frost lift rounded-[1.5rem] p-7 text-center"
              data-reveal
              data-reveal-delay={(i % 4) + 1}
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-rose-deep/20 bg-white/50 text-rose-deep">
                {p.icon}
              </div>
              <h4 className="font-display text-xl text-cocoa">{p.t}</h4>
              <p className="mt-2 text-sm leading-loose text-cocoa-soft">{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function StatsSection() {
  const stats = [
    { v: "+5000", l: "عميلة سعيدة" },
    { v: "+10", l: "سنوات في عالم الجمال" },
    { v: "+20", l: "خبيرة عناية" },
    { v: "98%", l: "نسبة الرضا" },
  ];
  return (
    <SectionShell id="stats" minH="min-h-[80vh]" className="flex items-center">
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-6 md:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.l}
              className="frost-strong rounded-[1.5rem] p-8 text-center"
              data-reveal
              data-reveal-delay={(i % 4) + 1}
            >
              <div className="font-display text-5xl text-rose-gold md:text-6xl">{s.v}</div>
              <div className="mt-2 text-xs tracking-[0.3em] text-cocoa-soft">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function TestimonialSection() {
  const reviews = [
    {
      name: "سارة العتيبي",
      role: "عميلة دائمة",
      text: "أجمل صالون جربته في الرياض — الخصوصية، الأجواء، والخبيرات بمستوى عالي جداً. خرجتُ وكأنّي وُلدتُ من جديد.",
    },
    {
      name: "نورة القحطاني",
      role: "عروس ٢٠٢٥",
      text: "حجزتُ باقة العروس وكانت تجربة لا تُنسى. كل تفصيلٍ مدروس، والنتيجة فاقت توقعاتي.",
    },
    {
      name: "ريم الحربي",
      role: "اشتراك شهري",
      text: "أصبح THE BALANCE روتيني الشهري للعناية بنفسي. المنتجات فاخرة والمكان هادئ بشكلٍ مذهل.",
    },
  ];
  return (
    <SectionShell id="testimonials" className="flex items-center">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-12 text-center" data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">آراء عميلاتنا</p>
          <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-5xl">
            تجاربٌ حقيقية… بكلماتهن.
          </h3>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {reviews.map((r, i) => (
            <article
              key={r.name}
              className="frost-strong relative rounded-[1.75rem] p-8"
              data-reveal
              data-reveal-delay={i + 1}
            >
              <div className="font-display absolute -top-5 right-8 text-6xl leading-none text-rose-gold">”</div>
              <div className="flex gap-1 text-rose-gold">
                {Array.from({ length: 5 }).map((_, k) => (
                  <span key={k}>★</span>
                ))}
              </div>
              <p className="mt-5 text-base leading-loose text-cocoa">{r.text}</p>
              <div className="divider-gold my-6 w-16" />
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-rose-gold" />
                <div>
                  <div className="text-sm text-cocoa">{r.name}</div>
                  <div className="text-[10px] tracking-[0.3em] text-cocoa-soft">{r.role}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function FaqSection() {
  const items = [
    { q: "هل الصالون مخصص للسيدات فقط؟", a: "نعم، THE BALANCE صالون نسائي 100% — بيئة خاصة وآمنة للسيدات فقط." },
    { q: "كيف يمكنني حجز موعد؟", a: "عبر النموذج في الأسفل، أو واتساب، أو الاتصال المباشر بنا خلال ساعات العمل." },
    { q: "هل أحتاج إلى حجز مسبق؟", a: "نعم، نُوصي بالحجز قبل 48 ساعة على الأقل لضمان موعدكِ المفضّل." },
    { q: "ما هي سياسة الإلغاء؟", a: "يمكنكِ إلغاء أو تعديل موعدكِ مجاناً قبل 24 ساعة من الموعد." },
  ];
  const [open, setOpen] = useState<number>(0);
  return (
    <SectionShell id="faq" className="flex items-center">
      <div className="mx-auto grid w-full max-w-6xl items-start gap-12 md:grid-cols-2">
        <div data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">الأسئلة الشائعة</p>
          <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-5xl">
            كل ما تودّين معرفته
            <br /> قبل زيارتكِ.
          </h3>
          <p className="mt-5 max-w-md text-cocoa-soft leading-loose">
            وإن لم تجدي إجابتكِ هنا، يسعدنا الإجابة عبر الواتساب أو الهاتف.
          </p>
        </div>
        <div className="space-y-3" data-reveal data-reveal-delay="2">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <button
                key={i}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className={`frost block w-full rounded-2xl px-6 py-5 text-right transition-all ${
                  isOpen ? "ring-1 ring-rose-deep/30" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`font-display text-2xl leading-none text-rose-gold transition-transform ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                  <span className="text-base text-cocoa">{it.q}</span>
                </div>
                <div
                  className={`grid overflow-hidden text-sm leading-loose text-cocoa-soft transition-all duration-500 ${
                    isOpen ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0">{it.a}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}

function ContactSection() {
  return (
    <SectionShell id="contact" className="flex items-center">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-12 text-center" data-reveal>
          <p className="text-xs tracking-[0.5em] text-rose-gold">تواصلي معنا</p>
          <h3 className="font-display mt-4 text-4xl leading-tight text-cocoa md:text-6xl">
            احجزي موعدكِ الآن.
          </h3>
          <p className="mx-auto mt-4 max-w-xl text-cocoa-soft leading-loose">
            املئي النموذج وسنتواصل معكِ خلال ساعة لتأكيد موعدكِ.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-5">
          {/* Booking form */}
          <form
            className="frost-strong md:col-span-3 rounded-[2rem] p-8 md:p-10"
            data-reveal
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="الاسم الكامل" placeholder="مثال: نورة العتيبي" />
              <Field label="رقم الجوال" placeholder="05xxxxxxxx" type="tel" />
              <div>
                <label className="block text-xs tracking-[0.3em] text-cocoa-soft">
                  الخدمة المطلوبة
                </label>
                <select className="mt-2 w-full rounded-2xl border border-cocoa/15 bg-white/60 px-4 py-3 text-sm text-cocoa outline-none transition focus:border-rose-deep/40">
                  <option>مساج استرخائي</option>
                  <option>عناية بالبشرة (فيشل)</option>
                  <option>حمّام مغربي ملكي</option>
                  <option>جلسات سبا واسترخاء</option>
                  <option>أروماثيرابي</option>
                  <option>مانيكير وباديكير</option>
                  <option>باقة العروس</option>
                </select>
              </div>
              <Field label="اليوم المفضّل" type="date" />
            </div>
            <div className="mt-4">
              <label className="block text-xs tracking-[0.3em] text-cocoa-soft">ملاحظات</label>
              <textarea
                rows={3}
                placeholder="أي تفاصيل تودّين إخبارنا بها…"
                className="mt-2 w-full rounded-2xl border border-cocoa/15 bg-white/60 px-4 py-3 text-sm text-cocoa outline-none transition focus:border-rose-deep/40"
              />
            </div>
            <button
              type="submit"
              className="mt-6 w-full rounded-full px-10 py-4 text-sm tracking-[0.3em] text-white shadow-[0_20px_50px_-15px_rgba(183,110,80,0.6)] transition hover:-translate-y-0.5 hover:opacity-95 bg-rose-gold"
            >
              احجزي موعدكِ
            </button>
          </form>

          {/* Info cards */}
          <div className="md:col-span-2 grid gap-6">
            <div className="frost-strong rounded-[1.5rem] p-7" data-reveal data-reveal-delay="1">
              <h4 className="font-display text-lg text-cocoa">ساعات العمل</h4>
              <div className="divider-gold my-3 w-16" />
              <p className="text-sm leading-loose text-cocoa-soft">
                السبت – الخميس: 10 ص — 10 م<br />
                الجمعة: مغلق
              </p>
            </div>
            <div className="frost-strong rounded-[1.5rem] p-7" data-reveal data-reveal-delay="2">
              <h4 className="font-display text-lg text-cocoa">العنوان</h4>
              <div className="divider-gold my-3 w-16" />
              <p className="text-sm leading-loose text-cocoa-soft">
                شارع التحلية، حي الورود<br />الرياض — المملكة العربية السعودية
              </p>
            </div>
            <div className="frost-strong rounded-[1.5rem] p-7" data-reveal data-reveal-delay="3">
              <h4 className="font-display text-lg text-cocoa">تواصل مباشر</h4>
              <div className="divider-gold my-3 w-16" />
              <p className="text-sm leading-loose text-cocoa-soft">
                966501234567<br />hello@thebalance.spa
              </p>
              <div className="mt-4 flex gap-3">
                <SocialDot label="واتساب" />
                <SocialDot label="انستغرام" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

function Field({
  label,
  placeholder,
  type = "text",
}: {
  label: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs tracking-[0.3em] text-cocoa-soft">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        className="mt-2 w-full rounded-2xl border border-cocoa/15 bg-white/60 px-4 py-3 text-sm text-cocoa outline-none transition placeholder:text-cocoa/40 focus:border-rose-deep/40"
      />
    </div>
  );
}

function SocialDot({ label }: { label: string }) {
  return (
    <a
      href="#"
      className="rounded-full border border-cocoa/15 bg-white/50 px-4 py-2 text-[10px] tracking-[0.3em] text-cocoa transition hover:bg-white/80"
    >
      {label}
    </a>
  );
}

function Footer() {
  const links = [
    ["#about", "عن الصالون"],
    ["#services", "خدماتنا"],
    ["#packages", "الباقات"],
    ["#testimonials", "آراء العميلات"],
    ["#contact", "تواصلي"],
  ];
  return (
    <footer className="relative z-20 border-t border-cocoa/10 bg-cream/60 px-6 py-14 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <LogoMark className="h-9 w-9" />
            <div className="leading-tight">
              <div className="font-display tracking-[0.3em] text-cocoa">THE BALANCE</div>
              <div className="text-[10px] tracking-[0.4em] text-cocoa-soft">WELLNESS & SPA</div>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-loose text-cocoa-soft">
            جمالكِ يبدأ من هنا — صالون نسائي فاخر للعناية والاسترخاء في قلب الرياض.
          </p>
        </div>
        <div>
          <h5 className="text-xs tracking-[0.3em] text-rose-gold">روابط سريعة</h5>
          <ul className="mt-4 space-y-2 text-sm text-cocoa-soft">
            {links.map(([h, l]) => (
              <li key={h}>
                <a href={h} className="story-link">{l}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h5 className="text-xs tracking-[0.3em] text-rose-gold">تابعينا</h5>
          <div className="mt-4 flex flex-wrap gap-2">
            <SocialDot label="انستغرام" />
            <SocialDot label="واتساب" />
            <SocialDot label="تيك توك" />
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-cocoa/10 pt-6 text-center text-[11px] tracking-[0.3em] text-cocoa-soft">
        © {new Date().getFullYear()} THE BALANCE — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}

/* ---------------- ICONS (line, rose-gold via currentColor) ---------------- */

const I = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">{children}</svg>
);
function IconLeaf() { return <I><path d="M5 19c10 0 14-6 14-14-8 0-14 4-14 14Z"/><path d="M5 19c3-3 6-5 10-7"/></I>; }
function IconDrop() { return <I><path d="M12 3c4 5 6 8 6 11a6 6 0 1 1-12 0c0-3 2-6 6-11Z"/></I>; }
function IconStone() { return <I><ellipse cx="12" cy="14" rx="8" ry="5"/><ellipse cx="12" cy="11" rx="5" ry="2.5"/></I>; }
function IconLotus() { return <I><path d="M12 5c2 4 4 6 4 9a4 4 0 0 1-8 0c0-3 2-5 4-9Z"/><path d="M4 14c2 3 5 4 8 4s6-1 8-4"/></I>; }
function IconFlask() { return <I><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/></I>; }
function IconSparkle() { return <I><path d="M12 4v6M12 14v6M4 12h6M14 12h6"/><circle cx="12" cy="12" r="1.5"/></I>; }
function IconBrush() { return <I><path d="M4 20c2 0 3-1 3-3l9-9-3-3-9 9c-2 0-3 1-3 3 0 1 1 3 3 3Z"/><path d="M13 5l3 3"/></I>; }
function IconHair() { return <I><path d="M4 14c0-6 4-10 8-10s8 4 8 10"/><path d="M4 14c0 3 2 6 5 6"/><path d="M20 14c0 3-2 6-5 6"/><path d="M9 14c1 3 2 5 3 6"/><path d="M15 14c-1 3-2 5-3 6"/></I>; }
function IconScissors() { return <I><circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8l12 9"/><path d="M8 16l12-9"/></I>; }
