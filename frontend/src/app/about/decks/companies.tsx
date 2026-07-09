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
  Sparkles,
  Target,
  ClipboardCheck,
  LineChart,
  Globe2,
  Megaphone,
  Handshake,
  Gauge,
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
        Impactboard · For Companies & HR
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
          <Kicker>For Companies & HR</Kicker>
          <h1 className="font-display text-[clamp(3.2rem,6.4vw,6rem)] leading-[0.95] tracking-tight text-cream">
            Engage your people.
            <span className="block text-sage italic font-normal">
              Advance your sustainability goals.
            </span>
          </h1>
          <p className="mt-10 max-w-2xl text-lg text-cream/80 leading-relaxed">
            Impactboard is the marketplace for sustainability experiences —
            built for HR, People, and Sustainability leaders who want stronger
            teams and real impact, not another one-off workshop.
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
      { Icon: HeartHandshake, t: "Cultures change together", d: "Movements form when people show up side by side." },
    ];
    return (
      <Slide n={n} total={total} title="Philosophy" variant="cream">
        <div className="flex flex-1 flex-col justify-center max-w-6xl">
          <Kicker>Our central belief</Kicker>
          <h2 className="font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep">
            Employees rarely build lasting habits alone.
          </h2>
          <p className="mt-8 text-xl text-foreground/75 leading-relaxed max-w-3xl">
            People join gyms. They learn in classrooms. They train in teams.
            They succeed because the people around them encourage them, motivate
            them, and keep them accountable.
          </p>
          <p className="mt-6 font-display text-2xl text-moss italic">
            Why should sustainability at work be any different?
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

  /* 3. The Challenge — HR-focused */
  ({ n, total }) => (
    <Slide n={n} total={total} title="The challenge">
      <div className="flex flex-col items-center text-center">
        <Pill>The HR & sustainability challenge</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep max-w-4xl">
          HR teams are asked to deliver <span className="text-moss">two priorities at once.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl text-lg leading-relaxed">
          Engage a hybrid workforce <em>and</em> bring sustainability to life.{" "}
          <span className="font-semibold text-foreground">
            Few solutions connect employee engagement and sustainability action.
          </span>
        </p>
      </div>
      <div className="mt-12 grid grid-cols-3 gap-6 flex-1">
        {[
          {
            tag: "Disengaged employees",
            img: workshop,
            d: "Hybrid teams feel disconnected. Engagement scores stall. Culture initiatives fade after the launch event.",
          },
          {
            tag: "Sustainability on paper",
            img: community,
            d: "Ambitious ESG goals stay trapped in reports and policies — far from what people actually do every day.",
          },
          {
            tag: "Siloed initiatives",
            img: moss,
            d: "Team building and sustainability live in different budgets and teams, rarely as one shared experience.",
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

  /* 4. Introducing Impactboard */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Introducing Impactboard" variant="cream">
      <div className="flex flex-col items-center text-center">
        <Pill>Introducing Impactboard</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.05] tracking-tight text-forest-deep max-w-5xl">
          One place to discover, compare, and book trusted sustainability
          experiences for your <span className="text-moss">teams.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl leading-relaxed">
          Vetted experts, ready-to-run formats, transparent pricing. HR and
          Sustainability leaders get a single source of truth — not a fragmented
          vendor search.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card shadow-sm p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-3 pb-4 border-b border-border">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <span className="ml-3 inline-flex items-center gap-2 font-display text-forest-deep">
            <Leaf className="h-4 w-4 text-moss" /> Impactboard
          </span>
          <div className="ml-6 flex-1 rounded-full bg-muted px-4 py-1.5 text-xs text-foreground/40">
            Search experiences for your team…
          </div>
        </div>
        <div className="mt-4 flex gap-6 text-xs uppercase tracking-[0.16em] text-foreground/60">
          <span className="text-forest-deep border-b-2 border-moss pb-2">Marketplace</span>
          <span className="pb-2">Bookings</span>
          <span className="pb-2">Experiences</span>
          <span className="pb-2">Reflections</span>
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

  /* 5. 5-step flow */
  ({ n, total }) => {
    const steps = [
      { Icon: UserSearch, t: "Experience together" },
      { Icon: CalendarCheck, t: "Reflect personally" },
      { Icon: CheckCircle2, t: "Commit to one action" },
      { Icon: TrendingUp, t: "Sustain new habits" },
      { Icon: Trophy, t: "See real impact" },
    ];
    return (
      <Slide n={n} total={total} title="How it creates action" variant="cream">
        <div className="flex flex-col items-center text-center">
          <Pill>How Impactboard creates action</Pill>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep max-w-5xl">
            How Impactboard turns a team experience into{" "}
            <span className="text-moss">lasting change.</span>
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

  /* 6. Why most initiatives fall short */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Why most initiatives fall short">
      <div className="flex flex-col items-center text-center">
        <Pill>Why most HR initiatives fall short</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-forest-deep max-w-5xl">
          Awareness alone rarely changes <span className="text-moss">behaviour.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl text-lg leading-relaxed">
          Town halls, e-learning, and campaigns build awareness. But people don't
          change because they hear something — they change because they live it
          with their team.
        </p>
      </div>
      <div className="mt-8 rounded-2xl border border-border bg-card p-8 flex flex-col items-center text-center max-w-4xl mx-auto w-full">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-moss/10 text-moss">
          <Heart className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h3 className="mt-4 font-display text-2xl text-forest-deep">
          The gap between awareness and action
        </h3>
        <p className="mt-3 text-foreground/70 leading-relaxed max-w-2xl">
          This is where most engagement and ESG efforts lose momentum.
          Impactboard is built to close that gap — turning every team experience
          into reflection, and reflection into action.
        </p>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-5 flex-1">
        {[
          { Icon: Shield, t: "Beyond presentations", d: "Teams learn through participation, not slides or PDFs." },
          { Icon: BarChart3, t: "Beyond awareness", d: "Experience creates the relevance that drives real behaviour change." },
          { Icon: Zap, t: "Beyond one-off events", d: "Reflection and action commitments turn moments into lasting habits." },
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

  /* 7. Experience grid */
  ({ n, total }) => (
    <Slide n={n} total={total} title="What an experience looks like" variant="cream">
      <div className="flex flex-col items-center text-center">
        <Pill>What a team experience looks like</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.02] tracking-tight text-forest-deep max-w-4xl">
          A guided sustainability <span className="text-moss">experience.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl leading-relaxed">
          Hands-on activities, open discussion, teamwork, reflection, and
          personal commitments — so your people learn by doing, together.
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
                <span className="rounded-full bg-moss text-cream text-[10px] px-2.5 py-0.5 font-semibold">Book</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Slide>
  ),

  /* 8. What organizations gain */
  ({ n, total }) => (
    <Slide n={n} total={total} title="What organizations gain">
      <div className="flex flex-col items-center text-center">
        <Pill>What companies & HR gain</Pill>
        <h2 className="mt-6 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.02] tracking-tight text-forest-deep max-w-5xl">
          Stronger culture, <span className="text-moss">advanced sustainability.</span>
        </h2>
        <p className="mt-5 text-foreground/70 max-w-3xl leading-relaxed">
          Sustainability becomes more powerful when employees participate, not
          just observe — and HR gets engagement that actually shows up in the
          numbers.
        </p>
      </div>
      <div className="mt-8 rounded-3xl border border-border bg-card p-8 grid grid-cols-2 gap-10 flex-1">
        <div className="flex flex-col justify-center gap-6">
          {[
            { Icon: Users, t: "HR & People Teams", d: "Stronger team connection, higher engagement scores, memorable shared experiences your people actually talk about." },
            { Icon: Leaf, t: "Sustainability & ESG Teams", d: "Higher participation, sustainability brought to life, evidence of action beyond reports." },
            { Icon: Briefcase, t: "Leadership Teams", d: "Stronger culture, shared purpose, and visible commitment to sustainability — internally and externally." },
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
        Impactboard helps organizations{" "}
        <span className="text-moss">strengthen culture while advancing sustainability goals.</span>
      </p>
    </Slide>
  ),

  /* 9. Today vs Tomorrow */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Today and tomorrow" variant="cream">
      <div className="grid grid-cols-2 gap-8 flex-1">
        {[
          {
            tag: "Today",
            t: "A marketplace for team sustainability experiences",
            items: [
              { Icon: UserSearch, h: "Discover", d: "Find trusted experts and meaningful experiences" },
              { Icon: CalendarCheck, h: "Book", d: "Run impactful experiences with your team" },
              { Icon: Briefcase, h: "Engage", d: "Turn participation into shared purpose" },
            ],
            img: community,
          },
          {
            tag: "Tomorrow",
            t: "Experience → Action → Habit → Impact",
            items: [
              { Icon: CheckCircle2, h: "Support employee action over time", d: "" },
              { Icon: CheckCircle2, h: "Encourage long-term behaviour change", d: "" },
              { Icon: CheckCircle2, h: "Measure real sustainability impact", d: "" },
            ],
            img: workshop,
            footer: "Experiences become the starting point for deeper, ongoing engagement — not one-off events.",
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

  /* 10. Built for HR */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Built for HR">
      <div className="grid grid-cols-2 gap-12 flex-1 items-center">
        <div>
          <Pill>Built for HR & People leaders</Pill>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,4.4vw,3.8rem)] leading-[1.02] tracking-tight text-forest-deep">
            Engagement that{" "}
            <span className="text-moss">connects to purpose.</span>
          </h2>
          <p className="mt-6 text-foreground/75 text-lg leading-relaxed max-w-md">
            Stop juggling vendors, chasing invoices, and hoping the next
            workshop sticks. Impactboard gives HR one place to source, run, and
            measure team experiences that double as sustainability action.
          </p>
          <button className="mt-8 inline-flex items-center gap-3 rounded-full bg-moss text-cream px-6 py-3 font-semibold shadow-md">
            Book a Discovery Call <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="relative rounded-3xl overflow-hidden h-[28rem] shadow-lg">
          <img src={teamPlanting} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-7 text-cream">
            <div className="font-display text-2xl leading-snug">Stronger teams.</div>
            <div className="font-display text-2xl leading-snug">Visible impact.</div>
            <p className="mt-3 text-sm text-cream/80">
              One platform. Vetted experts. Engagement and ESG, finally working
              together.
            </p>
          </div>
        </div>
      </div>
    </Slide>
  ),

  /* 11. Why HR chooses Impactboard — 9 grid (dark) */
  ({ n, total }) => {
    const items = [
      { Icon: Sparkles, t: "Memorable moments", d: "Experiences people remember and share." },
      { Icon: Handshake, t: "Vetted experts", d: "Trusted partners, quality you can stand behind." },
      { Icon: CalendarCheck, t: "Easy to run", d: "Source, book, schedule in one place." },
      { Icon: Target, t: "Aligned to goals", d: "Engagement and ESG in one motion." },
      { Icon: LineChart, t: "Participation insights", d: "See who joined, who acted, what landed." },
      { Icon: ClipboardCheck, t: "Action commitments", d: "Turn events into ongoing habits." },
      { Icon: Globe2, t: "Global & hybrid", d: "Run experiences anywhere your teams are." },
      { Icon: Gauge, t: "ESG-ready reporting", d: "Evidence for your sustainability story." },
      { Icon: Megaphone, t: "Internal stories", d: "Content your comms team will actually use." },
    ];
    return (
      <Slide n={n} total={total} title="Why HR chooses Impactboard" variant="dark">
        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-moss/20 text-sage px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]">
            <span className="h-1.5 w-1.5 rounded-full bg-sage" />
            Why HR & companies choose Impactboard
          </span>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.02] tracking-tight text-cream max-w-5xl">
            Everything you need to engage teams and advance sustainability.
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
          We bring the experts. You bring your people. Together, we turn
          awareness into action.
        </p>
      </Slide>
    );
  },

  /* 12. Founding Pilot — closing (dark) */
  ({ n, total }) => (
    <Slide n={n} total={total} title="Founding pilot" variant="dark">
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-moss/20 text-sage px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          Founding pilot program
        </span>
        <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.02] tracking-tight text-cream max-w-4xl">
          Become a Founding Pilot Organization.
        </h2>
        <div className="mt-10 font-display text-[8rem] leading-none text-sage/80">
          5
        </div>
        <div className="mt-2 text-cream/80 font-semibold">Pilot Organizations</div>
        <div className="mt-5 flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-sage text-sage">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-9 w-9 rounded-full border border-cream/15 bg-cream/5" />
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-cream/75 leading-relaxed">
          Run one of the first Impactboard experiences with your team and help
          define what meaningful sustainability engagement looks like inside
          modern organizations.
        </p>
        <button className="mt-10 inline-flex items-center gap-3 rounded-full border border-sage/60 bg-sage/10 text-sage px-7 py-3 font-semibold shadow-[0_0_40px_rgba(160,196,157,0.25)]">
          Apply for the Pilot <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-8 text-cream/55 italic text-sm">
          Because awareness is only the beginning. Action is what creates impact.
        </p>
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

export default function CompaniesHrDeck() {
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
