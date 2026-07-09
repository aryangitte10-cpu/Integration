"use client";
import { Fragment, type ReactNode } from "react";
import {
  Dumbbell,
  GraduationCap,
  Users,
  HeartHandshake,
  UserSearch,
  CalendarCheck,
  CheckCircle2,
  TrendingUp,
  Trophy,
  Heart,
  Shield,
  BarChart3,
  Zap,
  Search,
  ShoppingCart,
  RefreshCw,
  Brain,
  Award,
  Paintbrush,
  UserCheck,
  Rocket,
  Building2,
  Leaf,
  Briefcase,
  ArrowRight,
} from "lucide-react";
const heroForest = "/impactboard/hero-forest.jpg";
const teamPlanting = "/impactboard/team-planting.jpg";
const coastal = "/impactboard/coastal.jpg";
const community = "/impactboard/community.jpg";
const workshop = "/impactboard/workshop.jpg";
const moss = "/impactboard/moss.jpg";

/* ---------- primitives ---------- */

function Slide({
  n,
  total,
  title,
  children,
  variant,
}: {
  n: number;
  total: number;
  title?: string;
  children: ReactNode;
  variant?: "dark" | "cream";
}) {
  const cls = [
    "slide",
    "acc-slide",
    variant === "dark" ? "acc-dark" : "",
    variant === "cream" ? "acc-cream" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section className={cls}>
      <span className="slide-brand">
        <span className="dot" />
        Impactboard
      </span>
      <span className="slide-num">
        {String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}
        {title ? ` · ${title}` : ""}
      </span>
      {children}
    </section>
  );
}

function Kicker({ children }: { children: ReactNode }) {
  return <p className="kicker mb-4">{children}</p>;
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-moss/10 text-forest-deep px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]">
      <span className="h-1.5 w-1.5 rounded-full bg-moss" />
      {children}
    </span>
  );
}

/* ---------- slides ---------- */

const slides: Array<(p: { n: number; total: number }) => ReactNode> = [
  /* 1. Cover */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Cover" variant="dark">
      <div className="relative z-10 flex flex-1 flex-col justify-center">
        <div className="max-w-5xl">
          <Kicker>Impactboard · For Organisers</Kicker>
          <h1 className="font-display text-[clamp(3.2rem,6.4vw,6rem)] leading-[0.95] tracking-tight text-cream">
            Host the experiences
            <span className="block text-sage italic font-normal">
              that move organisations forward.
            </span>
          </h1>
          <p className="mt-10 max-w-2xl text-lg text-cream/80 leading-relaxed">
            Impactboard is the marketplace where sustainability organisers
            reach the right companies, fill their calendars, and turn every
            event into lasting impact.
          </p>
        </div>
      </div>
      <img
        src={heroForest}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/60 via-forest-deep/20 to-transparent" />
    </Slide>
  ),

  /* 2. Philosophy */
  ({ n, total }) => {
    const cards = [
      { Icon: Dumbbell, t: "People train together", d: "We join gyms because shared effort sustains us." },
      { Icon: GraduationCap, t: "People learn together", d: "Classrooms work because progress is shared." },
      { Icon: Users, t: "Teams grow together", d: "We achieve more when we are accountable to each other." },
      { Icon: HeartHandshake, t: "Communities act together", d: "Movements form when people show up side by side." },
    ];
    return (
      <Slide n={n} total={total} title="Philosophy" variant="cream">
        <div className="flex flex-1 flex-col justify-center max-w-6xl">
          <Kicker>Why organisers matter</Kicker>
          <h2 className="font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep">
            Sustainability isn't a solo journey. It's a team sport.
          </h2>
          <p className="mt-8 text-xl text-foreground/75 leading-relaxed max-w-3xl">
            Organisations want to act, but they don't change through reports.
            They change through experiences — guided by people who know how to
            lead a room, hold a moment, and turn participation into purpose.
          </p>
          <p className="mt-6 font-display text-2xl text-moss italic">
            That's where you come in.
          </p>
          <div className="mt-10 grid grid-cols-4 gap-4">
            {cards.map(({ Icon, t, d }) => (
              <div
                key={t}
                className="rounded-2xl border border-border bg-card p-6 flex flex-col gap-3"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-forest-deep/5 text-forest-deep">
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <div className="font-display text-forest-deep leading-snug">
                  {t}
                </div>
                <p className="text-sm text-foreground/65 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Slide>
    );
  },

  /* 3. The Challenge for organisers */
  ({ n, total }) => (
    <Slide n={n} total={total} title="The challenge">
      <div className="flex flex-col items-center text-center">
        <Pill>Organiser challenges</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep max-w-4xl">
          Why great sustainability work is{" "}
          <span className="text-moss">hard to host at scale.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl text-lg leading-relaxed">
          Reaching corporate buyers is hard. Filling a calendar of meaningful
          events is harder.{" "}
          <span className="font-semibold text-foreground">
            Impactboard removes both barriers so you can focus on facilitating.
          </span>
        </p>
      </div>
      <div className="mt-12 grid grid-cols-3 gap-6 flex-1">
        {[
          {
            tag: "Hard to reach buyers",
            img: workshop,
            d: "Get discovered by organisations actively looking for sustainability experiences — not cold outreach.",
          },
          {
            tag: "Empty calendars",
            img: community,
            d: "Even strong organisers struggle to keep their dates booked. We bring the demand to your storefront.",
          },
          {
            tag: "Hard to grow",
            img: moss,
            d: "Turn one event into long-term relationships, recurring bookings, and a reputation that compounds.",
          },
        ].map((c) => (
          <div key={c.tag} className="flex flex-col items-center text-center">
            <div className="relative h-32 w-32 rounded-full overflow-hidden ring-4 ring-white shadow-md">
              <img src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <span className="mt-5 inline-flex items-center rounded-full bg-moss text-cream px-5 py-2 text-sm font-semibold">
              {c.tag}
            </span>
            <div className="mt-4 rounded-2xl border border-border bg-card p-6 text-foreground/75 leading-relaxed">
              {c.d}
            </div>
          </div>
        ))}
      </div>
    </Slide>
  ),

  /* 4. Introducing Impactboard — marketplace mockup from organiser POV */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Your storefront" variant="cream">
      <div className="flex flex-col items-center text-center">
        <Pill>A home for organisers</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.05] tracking-tight text-forest-deep max-w-5xl">
          A branded storefront where organisations discover, compare, and book{" "}
          <span className="text-moss">your experiences.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl leading-relaxed">
          Your profile, reviews, availability, and pricing — all in one place.
          Companies come to you.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card shadow-sm p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-3 pb-4 border-b border-border">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <span className="ml-3 inline-flex items-center gap-2 font-display text-forest-deep">
            <Leaf className="h-4 w-4 text-moss" /> Impactboard · Organiser
          </span>
          <div className="ml-6 flex-1 rounded-full bg-muted px-4 py-1.5 text-xs text-foreground/40">
            Your experiences…
          </div>
        </div>
        <div className="mt-4 flex gap-6 text-xs uppercase tracking-[0.16em] text-foreground/60">
          <span className="text-forest-deep border-b-2 border-moss pb-2">My listings</span>
          <span className="pb-2">Bookings</span>
          <span className="pb-2">Reviews</span>
          <span className="pb-2">Analytics</span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-5 flex-1">
          {[
            { t: "Tree Planting & Restoration", img: teamPlanting, r: "4.7", p: "€2.10" },
            { t: "Circular Economy Workshop", img: workshop, r: "4.8", p: "€3.10" },
            { t: "Forest Cleanup Challenge", img: heroForest, r: "4.8", p: "€1.00" },
            { t: "Green Coding Hackathon", img: community, r: "4.9", p: "€4.00" },
            { t: "Coastal Cleanup Event", img: coastal, r: "4.7", p: "€3.10" },
            { t: "Low-Carbon Offsite Retreat", img: moss, r: "4.8", p: "€6.00" },
          ].map((c) => (
            <div key={c.t} className="rounded-xl border border-border overflow-hidden bg-cream">
              <div className="h-20 relative">
                <img src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="p-3">
                <div className="text-xs font-semibold text-forest-deep truncate">{c.t}</div>
                <div className="mt-1 text-[11px] text-foreground/60">
                  ★ {c.r} · {c.p}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Slide>
  ),

  /* 5. How organisers create action — 5-step */
  ({ n, total }) => {
    const steps = [
      { Icon: UserSearch, t: "Get discovered" },
      { Icon: CalendarCheck, t: "Host the experience" },
      { Icon: CheckCircle2, t: "Capture reflections" },
      { Icon: TrendingUp, t: "Drive recurring bookings" },
      { Icon: Trophy, t: "Prove your impact" },
    ];
    return (
      <Slide n={n} total={total} title="How it works for you" variant="cream">
        <div className="flex flex-col items-center text-center">
          <Pill>How it works for organisers</Pill>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep max-w-5xl">
            From discovery to{" "}
            <span className="text-moss">recurring engagement.</span>
          </h2>
        </div>
        <div className="mt-16 grid grid-cols-5 gap-4 flex-1 items-center">
          {steps.map(({ Icon, t }, i) => (
            <div key={t} className="flex flex-col items-center text-center">
              <div className="relative">
                <span className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-card shadow-md border border-border text-moss">
                  <Icon className="h-8 w-8" strokeWidth={1.6} />
                </span>
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-moss text-cream text-xs font-bold">
                  {i + 1}
                </span>
              </div>
              <div className="mt-6 font-display text-forest-deep">{t}</div>
            </div>
          ))}
        </div>
      </Slide>
    );
  },

  /* 6. Beyond one-off events */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Beyond one-off events">
      <div className="flex flex-col items-center text-center">
        <Pill>Beyond one-off events</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep max-w-5xl">
          One event is a moment.{" "}
          <span className="text-moss">A relationship is a business.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl text-lg leading-relaxed">
          Impactboard is built so the experiences you host don't end when the
          day does — they turn into reflections, habits, and repeat bookings.
        </p>
      </div>
      <div className="mt-8 rounded-2xl border border-border bg-card p-8 flex flex-col items-center text-center max-w-4xl mx-auto w-full">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-moss/10 text-moss">
          <Heart className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h3 className="mt-4 font-display text-2xl text-forest-deep">
          From event to habit
        </h3>
        <p className="mt-3 text-foreground/70 leading-relaxed max-w-2xl">
          Reflection prompts and follow-ups built into every booking — so your
          impact extends well beyond the event, and organisations have a reason
          to come back.
        </p>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-5 flex-1">
        {[
          { Icon: Shield, t: "Beyond presentations", d: "Participants learn by doing — and remember you for it." },
          { Icon: BarChart3, t: "Beyond awareness", d: "Reflection turns into action you can show in your reporting." },
          { Icon: Zap, t: "Beyond one-off events", d: "Repeat clients, annual programs, and recurring revenue." },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-6 flex flex-col items-center text-center">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-moss/10 text-moss">
              <Icon className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div className="mt-4 font-display text-lg text-forest-deep">{t}</div>
            <p className="mt-2 text-sm text-foreground/70 leading-relaxed">{d}</p>
          </div>
        ))}
      </div>
    </Slide>
  ),

  /* 7. Experiences you can host */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Experiences you can host" variant="cream">
      <div className="flex flex-col items-center text-center">
        <Pill>What you can host</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.02] tracking-tight text-forest-deep max-w-4xl">
          Your craft, your <span className="text-moss">storefront.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl leading-relaxed">
          From hands-on outdoor activities to workshops, hackathons, and
          retreats — list what you do best and let organisations book it.
        </p>
      </div>
      <div className="mt-8 grid grid-cols-4 gap-5 flex-1">
        {[
          { t: "Tree Planting & Restoration", img: teamPlanting, loc: "UK", r: "4.7", p: "€2.10" },
          { t: "Circular Economy Workshop", img: workshop, loc: "New York", r: "4.8", p: "€3.10" },
          { t: "Forest Cleanup Challenge", img: heroForest, loc: "Worldwide", r: "4.8", p: "€1.00" },
          { t: "Green Coding Hackathon", img: community, loc: "London", r: "4.9", p: "€4.00" },
          { t: "Coastal Cleanup Event", img: coastal, loc: "Worldwide", r: "4.7", p: "€3.10" },
          { t: "Low-Carbon Offsite Retreat", img: moss, loc: "Germany", r: "4.8", p: "€6.00" },
          { t: "Nature Immersion Workshop", img: heroForest, loc: "France", r: "4.9", p: "€4.10" },
          { t: "Zero-Waste Challenge", img: teamPlanting, loc: "Worldwide", r: "4.7", p: "€7.00" },
        ].map((c) => (
          <div key={c.t} className="rounded-2xl bg-card border border-border overflow-hidden flex flex-col">
            <div className="h-24 relative">
              <img src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <div className="p-3 flex flex-col gap-1">
              <div className="text-xs font-semibold text-forest-deep">{c.t}</div>
              <div className="text-[11px] text-foreground/60">★ {c.r} · {c.p}</div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[10px] text-foreground/50">{c.loc}</span>
                <span className="rounded-full bg-moss text-cream text-[10px] px-2.5 py-0.5 font-semibold">Host</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Slide>
  ),

  /* 8. What organisers gain */
  ({ n, total }) => (
    <Slide n={n} total={total} title="What organisers gain">
      <div className="flex flex-col items-center text-center">
        <Pill>What organisers gain</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.02] tracking-tight text-forest-deep max-w-5xl">
          More reach, more bookings,{" "}
          <span className="text-moss">more impact.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl leading-relaxed">
          Impactboard handles discovery, logistics, and reporting so you can
          stay focused on facilitating great experiences.
        </p>
      </div>
      <div className="mt-8 rounded-3xl border border-border bg-card p-8 grid grid-cols-2 gap-10 flex-1">
        <div className="flex flex-col justify-center gap-6">
          {[
            { Icon: Users, t: "Reach the right organisations", d: "Get in front of HR, People, and Sustainability buyers actively searching." },
            { Icon: Leaf, t: "Showcase your expertise", d: "A branded profile with reviews, proof of impact, and trusted social signals." },
            { Icon: Briefcase, t: "Grow predictably", d: "Turn one engagement into long-term relationships and recurring work." },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="flex gap-4">
              <span className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-moss/10 text-moss">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div>
                <div className="font-display text-lg text-forest-deep">{t}</div>
                <p className="mt-1 text-sm text-foreground/70 leading-relaxed">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="relative rounded-2xl overflow-hidden min-h-[18rem]">
          <img src={workshop} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
      <p className="mt-6 text-center font-display text-xl text-forest-deep">
        We bring the organisations.{" "}
        <span className="text-moss">You bring the experience.</span>
      </p>
    </Slide>
  ),

  /* 9. Today vs Tomorrow for organisers */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Today and tomorrow" variant="cream">
      <div className="grid grid-cols-2 gap-8 flex-1">
        {[
          {
            tag: "Today",
            t: "A marketplace that brings buyers to you",
            items: [
              { Icon: UserSearch, h: "Be discovered", d: "Companies search Impactboard for trusted organisers" },
              { Icon: CalendarCheck, h: "Fill your calendar", d: "Bookings, payments, and logistics handled in one place" },
              { Icon: Briefcase, h: "Get paid faster", d: "Transparent pricing, clean checkout, less admin" },
            ],
            img: community,
          },
          {
            tag: "Tomorrow",
            t: "From single events to ongoing programs",
            items: [
              { Icon: CheckCircle2, h: "Recurring engagement built in", d: "" },
              { Icon: CheckCircle2, h: "Automated impact reporting for clients", d: "" },
              { Icon: CheckCircle2, h: "A reputation that compounds with every review", d: "" },
            ],
            img: workshop,
            footer: "Each event becomes the start of a relationship — not the end of a transaction.",
          },
        ].map((col) => (
          <div key={col.tag} className="flex flex-col">
            <Pill>{col.tag}</Pill>
            <h3 className="mt-5 font-display text-3xl text-forest-deep leading-tight">
              {col.t}
            </h3>
            <div className="mt-6 rounded-2xl border border-border bg-card p-6 flex flex-col gap-4">
              {col.items.map(({ Icon, h, d }) => (
                <div key={h} className="flex gap-4">
                  <span className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-moss/10 text-moss">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div>
                    <div className="font-semibold text-forest-deep">{h}</div>
                    {d ? <div className="text-sm text-foreground/65">{d}</div> : null}
                  </div>
                </div>
              ))}
              {col.footer ? (
                <p className="mt-2 pt-4 border-t border-border text-sm text-foreground/65 leading-relaxed">
                  {col.footer}
                </p>
              ) : null}
            </div>
            <div className="mt-5 rounded-2xl overflow-hidden h-44 relative">
              <img src={col.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </div>
        ))}
      </div>
    </Slide>
  ),

  /* 10. Reach the organisations that need your impact */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Reach the right organisations">
      <div className="grid grid-cols-2 gap-12 flex-1 items-center">
        <div>
          <Pill>What organisers gain</Pill>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,4.4vw,3.8rem)] leading-[1.02] tracking-tight text-forest-deep">
            Reach the organisations{" "}
            <span className="text-moss">that need your impact.</span>
          </h2>
          <p className="mt-6 text-foreground/75 text-lg leading-relaxed max-w-md">
            Impactboard helps organisers reach corporate customers, showcase
            their expertise, grow their income, and expand their impact —
            without chasing leads.
          </p>
          <button className="mt-8 inline-flex items-center gap-3 rounded-full bg-moss text-cream px-6 py-3 font-semibold shadow-md">
            Join as an Organiser <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="relative rounded-3xl overflow-hidden h-[28rem] shadow-lg">
          <img src={teamPlanting} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-7 text-cream">
            <div className="font-display text-2xl leading-snug">Grow your reach.</div>
            <div className="font-display text-2xl leading-snug">Make hosting easier.</div>
            <p className="mt-3 text-sm text-cream/80">
              Impactboard: the infrastructure to connect with companies. Focus
              on what you do best — we'll handle finding you clients.
            </p>
          </div>
        </div>
      </div>
    </Slide>
  ),

  /* 11. Everything you need — dark grid */
  ({ n, total }) => {
    const items = [
      { Icon: Search, t: "Stop chasing leads", d: "Companies come to you" },
      { Icon: ShoppingCart, t: "A premium storefront", d: "Your own branded page" },
      { Icon: RefreshCw, t: "From event to habit", d: "Recurring engagement built in" },
      { Icon: BarChart3, t: "Solve the data need", d: "Impact reporting automated" },
      { Icon: Brain, t: "Smart dashboards", d: "Real-time analytics" },
      { Icon: Award, t: "Build reputation", d: "Reviews & social proof" },
      { Icon: Paintbrush, t: "Focus on your craft", d: "We handle the rest" },
      { Icon: UserCheck, t: "Vetted community", d: "Quality over quantity" },
      { Icon: Rocket, t: "The organiser pilot", d: "Shape the platform" },
    ];
    return (
      <Slide n={n} total={total} title="Why organisers choose Impactboard" variant="dark">
        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-moss/20 text-sage px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]">
            <span className="h-1.5 w-1.5 rounded-full bg-sage" />
            Why organisers choose Impactboard
          </span>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-cream max-w-5xl">
            Everything you need to grow your impact.
          </h2>
        </div>
        <div className="relative z-10 mt-10 grid grid-cols-3 gap-5 flex-1">
          {items.map(({ Icon, t, d }) => (
            <div
              key={t}
              className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-6 flex flex-col items-center text-center"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-moss/15 text-sage">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div className="mt-4 font-display text-cream uppercase tracking-wide text-sm">
                {t}
              </div>
              <p className="mt-1 text-xs text-cream/55 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
        <p className="relative z-10 mt-6 text-center text-cream/70 italic text-sm">
          You bring the experiences. We bring the organisations. Together, we
          turn awareness into action.
        </p>
      </Slide>
    );
  },

  /* 12. Founding Organiser */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Founding organiser network" variant="dark">
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-moss/20 text-sage px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          Founding network
        </span>
        <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.02] tracking-tight text-cream max-w-4xl">
          Become a founding organiser.
        </h2>
        <p className="mt-5 max-w-2xl text-cream/75 leading-relaxed">
          Help build the founding network of sustainability facilitators
          bringing impactful experiences to organisations.
        </p>
        <div className="mt-10 grid grid-cols-4 gap-4 max-w-3xl w-full">
          {[
            { Icon: Award, t: "Featured placement" },
            { Icon: CheckCircle2, t: "Zero platform fees" },
            { Icon: Building2, t: "Shape the product" },
            { Icon: Rocket, t: "Content & launch support" },
          ].map(({ Icon, t }) => (
            <div
              key={t}
              className="rounded-2xl border border-cream/10 bg-cream/[0.04] p-5 flex flex-col items-center text-center gap-3"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-moss/15 text-sage">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div className="text-cream font-semibold text-sm">{t}</div>
            </div>
          ))}
        </div>
        <p className="mt-8 italic text-cream/60 text-sm">
          A limited founding cohort shaping how sustainability reaches the
          workplace.
        </p>
        <button className="mt-8 inline-flex items-center gap-3 rounded-full border border-sage/60 bg-sage/10 text-sage px-7 py-3 font-semibold shadow-[0_0_40px_rgba(160,196,157,0.25)]">
          Apply to the Founding Network <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <img
        src={coastal}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-15"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-forest-deep via-forest-deep/90 to-forest-deep" />
    </Slide>
  ),
];

export default function OrganisersDeck() {
  const total = slides.length;
  return (
    <main className="acc-deck">
      <button
        onClick={() => window.print()}
        className="no-print fixed bottom-6 right-6 z-50 rounded-full bg-forest-deep text-cream px-5 py-3 text-sm font-medium shadow-lg hover:bg-forest transition"
      >
        Download PDF
      </button>
      {slides.map((render, i) => (
        <Fragment key={i}>{render({ n: i + 1, total })}</Fragment>
      ))}
      <style>{`
        .acc-slide.acc-dark { background: linear-gradient(180deg, hsl(var(--forest-deep)) 0%, hsl(146 22% 8%) 100%); color: hsl(var(--cream)); }
        .acc-slide.acc-dark .slide-brand { color: hsl(var(--cream)); }
        .acc-slide.acc-dark .slide-num { color: color-mix(in oklab, hsl(var(--cream)) 60%, transparent); }
        .acc-slide.acc-dark .kicker { color: hsl(var(--sage)); }
        .acc-slide.acc-cream { background: linear-gradient(180deg, hsl(var(--cream)) 0%, #fff 100%); }
      `}</style>
    </main>
  );
}
