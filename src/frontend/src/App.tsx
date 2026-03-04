import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { Flame, Loader2, Music, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import type { OfferingCount } from "./backend.d";
import {
  OfferingType,
  useAllOfferingCounts,
  useMakeOffering,
  useRecentPrayers,
  useSubmitPrayer,
  useTotalCount,
} from "./hooks/useQueries";

// ─── Static star positions for background ─────────────────
const STAR_POSITIONS = Array.from({ length: 40 }, (_, i) => ({
  key: `star-${i}`,
  size: 1 + (i % 3),
  top: (i * 7 + 5) % 100,
  left: (i * 13 + 8) % 100,
  delay: (i * 0.3) % 3,
}));

// ─── Static skeleton keys ──────────────────────────────────
const OFFERING_SKELETON_KEYS = [
  "sk-o-1",
  "sk-o-2",
  "sk-o-3",
  "sk-o-4",
  "sk-o-5",
  "sk-o-6",
];
const PRAYER_SKELETON_KEYS = ["sk-p-1", "sk-p-2", "sk-p-3"];

// ─── Offering config ───────────────────────────────────────
const OFFERINGS = [
  {
    type: OfferingType.dugdha,
    emoji: "🥛",
    name: "Dugdha",
    english: "Milk",
    message: "Your milk offering has been accepted by Lord Krishna",
    color: "from-blue-900/40 to-indigo-900/40",
    border: "border-blue-400/30",
  },
  {
    type: OfferingType.dadhi,
    emoji: "🍶",
    name: "Dadhi",
    english: "Curd",
    message: "Your curd offering has been accepted by Lord Krishna",
    color: "from-amber-900/40 to-orange-900/40",
    border: "border-amber-400/30",
  },
  {
    type: OfferingType.madhu,
    emoji: "🍯",
    name: "Madhu",
    english: "Honey",
    message: "Your honey offering has been accepted by Lord Krishna",
    color: "from-yellow-900/40 to-amber-900/40",
    border: "border-yellow-400/30",
  },
  {
    type: OfferingType.ghrita,
    emoji: "🧈",
    name: "Ghrita",
    english: "Ghee",
    message: "Your ghee offering has been accepted by Lord Krishna",
    color: "from-orange-900/40 to-red-900/40",
    border: "border-orange-400/30",
  },
  {
    type: OfferingType.pushpa,
    emoji: "🌸",
    name: "Pushpa",
    english: "Flowers",
    message: "Your flower offering has been accepted by Lord Krishna",
    color: "from-pink-900/40 to-rose-900/40",
    border: "border-pink-400/30",
  },
  {
    type: OfferingType.jal,
    emoji: "💧",
    name: "Jal",
    english: "Sacred Water",
    message: "Your sacred water offering has been accepted by Lord Krishna",
    color: "from-cyan-900/40 to-teal-900/40",
    border: "border-cyan-400/30",
  },
] as const;

// ─── Mantras ───────────────────────────────────────────────
const MANTRAS = [
  {
    id: "hare-krishna",
    title: "Hare Krishna Maha Mantra",
    subtitle: "The Great Liberation Mantra",
    text: "Hare Krishna Hare Krishna\nKrishna Krishna Hare Hare\nHare Rama Hare Rama\nRama Rama Hare Hare",
    meaning:
      "A prayer surrendering to the divine energy of Lord Krishna and Rama",
  },
  {
    id: "mool-mantra",
    title: "Krishna Mool Mantra",
    subtitle: "The Seed Mantra of Krishna",
    text: "ॐ क्लीं कृष्णाय नमः",
    textRomanized: "Om Kleem Krishnaaya Namaha",
    meaning: "I bow to Lord Krishna, the all-attractive one",
  },
  {
    id: "govinda-mantra",
    title: "Govinda Mantra",
    subtitle: "The Mantra of the Cowherd Lord",
    text: "ॐ नमो भगवते वासुदेवाय",
    textRomanized: "Om Namo Bhagavate Vasudevaya",
    meaning: "I surrender to the Supreme Lord Vasudeva",
  },
];

// ─── Ripple component ──────────────────────────────────────
function OfferingRipple({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          initial={{ opacity: 0.8, scale: 0.5 }}
          animate={{ opacity: 0, scale: 2.2 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{
            background:
              "radial-gradient(circle, oklch(0.82 0.18 85 / 0.7) 0%, transparent 70%)",
          }}
        />
      )}
    </AnimatePresence>
  );
}

// ─── Floating particle ─────────────────────────────────────
function FloatingParticle({ emoji, x }: { emoji: string; x: number }) {
  return (
    <motion.span
      className="absolute text-2xl pointer-events-none z-10 select-none"
      style={{ left: `${x}%`, bottom: "50%" }}
      initial={{ y: 0, opacity: 1 }}
      animate={{ y: -80, opacity: 0 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
    >
      {emoji}
    </motion.span>
  );
}

// ─── Offering button ───────────────────────────────────────
function OfferingButton({
  offering,
  count,
  onOffer,
}: {
  offering: (typeof OFFERINGS)[number];
  count: number;
  onOffer: (type: OfferingType) => void;
}) {
  const [ripple, setRipple] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number }[]>([]);
  const particleId = useRef(0);

  const handleClick = useCallback(() => {
    setRipple(true);
    setTimeout(() => setRipple(false), 800);

    const newParticles = Array.from({ length: 3 }, () => ({
      id: particleId.current++,
      x: 20 + Math.random() * 60,
    }));
    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(
      () =>
        setParticles((prev) =>
          prev.filter((p) => !newParticles.find((np) => np.id === p.id)),
        ),
      1400,
    );

    onOffer(offering.type);
  }, [offering, onOffer]);

  const ocid = `offering.${offering.type}.button` as const;

  return (
    <motion.div
      className="relative flex flex-col items-center gap-2"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
    >
      {/* Floating particles */}
      {particles.map((p) => (
        <FloatingParticle key={p.id} emoji={offering.emoji} x={p.x} />
      ))}

      <button
        type="button"
        data-ocid={ocid}
        onClick={handleClick}
        className={`relative overflow-hidden w-full rounded-xl border ${offering.border} bg-gradient-to-br ${offering.color} p-4 flex flex-col items-center gap-2 cursor-pointer transition-all duration-200 hover:border-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
        style={{
          backdropFilter: "blur(12px)",
        }}
      >
        <OfferingRipple active={ripple} />
        <span className="text-4xl">{offering.emoji}</span>
        <div className="text-center">
          <p className="font-display font-semibold text-sm text-gold leading-tight">
            {offering.name}
          </p>
          <p className="font-body text-xs text-muted-foreground">
            {offering.english}
          </p>
        </div>
      </button>

      {/* Count badge */}
      <span className="text-xs font-body text-muted-foreground">
        {count.toLocaleString()} offered
      </span>
    </motion.div>
  );
}

// ─── Mantra card ───────────────────────────────────────────
function MantraCard({
  mantra,
  index,
}: { mantra: (typeof MANTRAS)[number]; index: number }) {
  const [chanting, setChanting] = useState(false);

  const handleChant = () => {
    setChanting(true);
    setTimeout(() => setChanting(false), 1600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15, duration: 0.6, ease: "easeOut" }}
      className={`relative rounded-2xl border border-border p-6 overflow-hidden transition-colors duration-700 ${chanting ? "animate-chant" : ""}`}
      style={{
        background: "oklch(0.14 0.025 285 / 0.9)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Decorative glow */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.82 0.18 85 / 0.12) 0%, transparent 70%)",
          transform: "translate(40%, -40%)",
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-primary leading-tight">
              {mantra.title}
            </h3>
            <p className="text-xs text-muted-foreground font-body mt-0.5">
              {mantra.subtitle}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleChant}
            className="shrink-0 border-gold/40 text-gold hover:bg-gold/10 hover:border-gold/70 font-body"
          >
            <Music className="w-3 h-3 mr-1.5" />
            Chant
          </Button>
        </div>

        <div
          className={`rounded-xl p-4 mb-4 border border-border/50 transition-all duration-500 ${chanting ? "border-gold/50 shadow-[0_0_20px_oklch(0.82_0.18_85/0.25)]" : ""}`}
          style={{ background: "oklch(0.10 0.018 285 / 0.8)" }}
        >
          <p className="font-crimson text-xl text-sacred-cream leading-relaxed whitespace-pre-line tracking-wide">
            {mantra.text}
          </p>
          {"textRomanized" in mantra && (
            <p className="font-body text-sm text-muted-foreground mt-2 italic">
              {mantra.textRomanized}
            </p>
          )}
        </div>

        <p className="text-sm text-muted-foreground font-body italic">
          "{mantra.meaning}"
        </p>
      </div>
    </motion.div>
  );
}

// ─── Prayer card ───────────────────────────────────────────
function PrayerCard({ prayer, index }: { prayer: string; index: number }) {
  return (
    <motion.div
      data-ocid={`prayer.item.${index}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      className="rounded-xl border border-border/60 p-4"
      style={{ background: "oklch(0.14 0.025 285 / 0.7)" }}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl mt-0.5">🙏</span>
        <p className="font-body text-sm text-foreground/85 leading-relaxed">
          {prayer}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Main App ──────────────────────────────────────────────
export default function App() {
  const [prayer, setPrayer] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { data: totalCount, isLoading: totalLoading } = useTotalCount();
  const { data: offeringCounts, isLoading: countsLoading } =
    useAllOfferingCounts();
  const { data: recentPrayers, isLoading: prayersLoading } = useRecentPrayers();

  const makeOffering = useMakeOffering();
  const submitPrayer = useSubmitPrayer();

  // Helper: get count for a specific offering type
  const getCount = useCallback(
    (type: OfferingType): number => {
      if (!offeringCounts) return 0;
      const found = offeringCounts.find(
        (c: OfferingCount) => c.offeringType === type,
      );
      return found ? Number(found.count) : 0;
    },
    [offeringCounts],
  );

  const handleOffering = useCallback(
    async (type: OfferingType) => {
      const config = OFFERINGS.find((o) => o.type === type);
      try {
        await makeOffering.mutateAsync(type);
        toast.success(config?.message ?? "Offering accepted!", {
          description: "🌺 Jai Shri Krishna 🌺",
          duration: 4000,
        });
      } catch {
        toast.error("Could not complete offering. Please try again.");
      }
    },
    [makeOffering],
  );

  const handlePrayerSubmit = useCallback(async () => {
    const trimmed = prayer.trim();
    if (!trimmed) {
      toast.error("Please write your prayer before offering.");
      return;
    }
    try {
      await submitPrayer.mutateAsync(trimmed);
      setPrayer("");
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
      toast.success("Your prayer has been offered to Lord Krishna 🙏");
    } catch {
      toast.error("Could not submit prayer. Please try again.");
    }
  }, [prayer, submitPrayer]);

  return (
    <div
      className="min-h-screen w-full relative overflow-x-hidden"
      style={{
        background:
          "radial-gradient(ellipse 100% 60% at 50% 0%, oklch(0.22 0.055 285) 0%, oklch(0.10 0.018 285) 55%)",
      }}
    >
      {/* Toaster */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "oklch(0.18 0.035 285)",
            border: "1px solid oklch(0.82 0.18 85 / 0.3)",
            color: "oklch(0.96 0.012 65)",
          },
        }}
      />

      {/* Atmospheric background stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {STAR_POSITIONS.map((star) => (
          <div
            key={star.key}
            className="absolute rounded-full animate-divine-glow"
            style={{
              width: `${star.size}px`,
              height: `${star.size}px`,
              top: `${star.top}%`,
              left: `${star.left}%`,
              background: "oklch(0.90 0.10 75)",
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-10 py-4 px-6 border-b border-border/40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔱</span>
            <span className="font-display font-bold text-primary text-lg tracking-wide">
              Shri Krishna Abhishek
            </span>
          </div>
          <Badge
            variant="outline"
            className="border-gold/50 text-gold font-body text-xs px-3 py-1"
          >
            <Flame className="w-3 h-3 mr-1.5 text-primary" />
            Jai Shri Krishna
          </Badge>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pb-20">
        {/* ── HERO ── */}
        <section
          data-ocid="hero.section"
          className="py-16 md:py-24 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative inline-block mb-10"
          >
            {/* Divine glow ring behind image */}
            <div
              className="absolute inset-0 rounded-full animate-divine-glow"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.82 0.18 85 / 0.35) 20%, transparent 70%)",
                transform: "scale(1.3)",
                zIndex: 0,
              }}
            />
            <img
              src="/assets/generated/krishna-divine.dim_600x800.png"
              alt="Lord Krishna — Divine Abhishek"
              className="relative z-10 w-56 md:w-72 rounded-3xl object-cover shadow-[0_8px_60px_oklch(0.82_0.18_85/0.4)]"
              style={{
                border: "2px solid oklch(0.82 0.18 85 / 0.5)",
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            <h1
              className="font-display font-black text-4xl md:text-6xl text-transparent bg-clip-text leading-tight mb-4"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, oklch(0.82 0.18 85) 0%, oklch(0.68 0.19 45) 50%, oklch(0.82 0.18 85) 100%)",
                backgroundSize: "200% auto",
                animation: "shimmer 4s linear infinite",
              }}
            >
              Shri Krishna Abhishek
            </h1>
            <p className="font-crimson text-xl md:text-2xl text-foreground/75 max-w-xl mx-auto leading-relaxed italic">
              Perform the sacred Abhishek ritual and offer your devotion to Lord
              Krishna
            </p>
          </motion.div>

          {/* Total count badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.55, duration: 0.6, type: "spring" }}
            className="mt-8 inline-flex items-center gap-3 rounded-full px-6 py-3 border border-gold/40"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.18 0.04 285) 0%, oklch(0.22 0.05 285) 100%)",
              boxShadow: "0 4px 24px oklch(0.82 0.18 85 / 0.15)",
            }}
          >
            <Sparkles className="w-5 h-5 text-gold" />
            {totalLoading ? (
              <Skeleton
                className="h-5 w-24"
                data-ocid="offerings.loading_state"
              />
            ) : (
              <span className="font-display font-bold text-xl text-gold">
                {Number(totalCount ?? 0).toLocaleString()}
              </span>
            )}
            <span className="font-body text-sm text-muted-foreground">
              sacred offerings made
            </span>
          </motion.div>
        </section>

        {/* ── SACRED DIVIDER ── */}
        <div className="divider-sacred mb-12 text-gold/60 font-body text-sm tracking-widest">
          ✦ ॐ ✦
        </div>

        {/* ── ABHISHEK ── */}
        <section data-ocid="abhishek.section" className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10"
          >
            <h2 className="font-display font-bold text-3xl md:text-4xl text-primary mb-2">
              Perform Abhishek
            </h2>
            <p className="font-body text-muted-foreground">
              Choose your sacred offering to bathe and anoint Lord Krishna
            </p>
          </motion.div>

          {countsLoading ? (
            <div
              data-ocid="offerings.loading_state"
              className="grid grid-cols-2 sm:grid-cols-3 gap-4"
            >
              {OFFERING_SKELETON_KEYS.map((k) => (
                <Skeleton key={k} className="h-28 rounded-xl" />
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 gap-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.08 } },
              }}
            >
              {OFFERINGS.map((offering) => (
                <motion.div
                  key={offering.type}
                  variants={{
                    hidden: { opacity: 0, y: 24 },
                    visible: { opacity: 1, y: 0 },
                  }}
                >
                  <OfferingButton
                    offering={offering}
                    count={getCount(offering.type)}
                    onOffer={handleOffering}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* ── SACRED DIVIDER ── */}
        <div className="divider-sacred mb-12 text-gold/60 font-body text-sm tracking-widest">
          ✦ कृष्ण ✦
        </div>

        {/* ── MANTRAS ── */}
        <section data-ocid="mantra.section" className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10"
          >
            <h2 className="font-display font-bold text-3xl md:text-4xl text-primary mb-2">
              Sacred Mantras
            </h2>
            <p className="font-body text-muted-foreground">
              Chant these divine mantras to invoke the blessings of Lord Krishna
            </p>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-1">
            {MANTRAS.map((mantra, i) => (
              <MantraCard key={mantra.id} mantra={mantra} index={i} />
            ))}
          </div>
        </section>

        {/* ── SACRED DIVIDER ── */}
        <div className="divider-sacred mb-12 text-gold/60 font-body text-sm tracking-widest">
          ✦ भक्ति ✦
        </div>

        {/* ── DEVOTIONAL PRAYERS ── */}
        <section data-ocid="prayer.section" className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10"
          >
            <h2 className="font-display font-bold text-3xl md:text-4xl text-primary mb-2">
              Devotion Wall
            </h2>
            <p className="font-body text-muted-foreground">
              Share your prayers and devotional messages with the community
            </p>
          </motion.div>

          {/* Prayer submission */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-border p-6 mb-8"
            style={{
              background: "oklch(0.14 0.025 285 / 0.85)",
              backdropFilter: "blur(16px)",
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🙏</span>
              <h3 className="font-display font-semibold text-lg text-foreground">
                Offer Your Prayer
              </h3>
            </div>

            <Textarea
              data-ocid="prayer.textarea"
              value={prayer}
              onChange={(e) => setPrayer(e.target.value)}
              placeholder="Write your devotional message, prayer, or gratitude to Lord Krishna..."
              maxLength={500}
              rows={4}
              className="mb-3 font-body text-sm resize-none border-border/60 bg-background/50 focus:border-primary/60 placeholder:text-muted-foreground/60"
            />
            <div className="flex items-center justify-between">
              <span className="font-body text-xs text-muted-foreground">
                {prayer.length}/500 characters
              </span>
              <div className="flex gap-2 items-center">
                {submitSuccess && (
                  <motion.span
                    data-ocid="prayer.success_state"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="font-body text-sm text-green-400"
                  >
                    🌺 Prayer offered!
                  </motion.span>
                )}
                <Button
                  data-ocid="prayer.submit_button"
                  onClick={handlePrayerSubmit}
                  disabled={submitPrayer.isPending || !prayer.trim()}
                  className="font-body bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {submitPrayer.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Offering...
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4 mr-2" />
                      Offer Prayer
                    </>
                  )}
                </Button>
              </div>
            </div>
            {submitPrayer.isError && (
              <p
                data-ocid="prayer.error_state"
                className="font-body text-sm text-destructive mt-2"
              >
                Failed to submit prayer. Please try again.
              </p>
            )}
          </motion.div>

          {/* Recent prayers */}
          <div>
            <h3 className="font-display font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
              <span>🌸</span> Recent Prayers
            </h3>

            {prayersLoading ? (
              <div data-ocid="prayer.loading_state" className="space-y-3">
                {PRAYER_SKELETON_KEYS.map((k) => (
                  <Skeleton key={k} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : (recentPrayers?.length ?? 0) === 0 ? (
              <div
                data-ocid="prayer.empty_state"
                className="rounded-2xl border border-border/40 p-8 text-center"
                style={{ background: "oklch(0.14 0.025 285 / 0.6)" }}
              >
                <span className="text-4xl block mb-3">🪷</span>
                <p className="font-body text-muted-foreground text-sm">
                  Be the first to offer a prayer to Lord Krishna
                </p>
              </div>
            ) : (
              <ScrollArea className="max-h-96">
                <div data-ocid="prayer.list" className="space-y-3 pr-3">
                  {recentPrayers!.map((p, i) => (
                    <PrayerCard
                      key={`prayer-${i}-${p.slice(0, 12)}`}
                      prayer={p}
                      index={i + 1}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/40 py-8 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="divider-sacred mb-6 text-gold/40 font-body text-xs tracking-widest">
            ✦ ॐ नमो भगवते वासुदेवाय ✦
          </div>
          <p className="font-body text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with{" "}
            <span className="text-primary">❤</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== "undefined" ? window.location.hostname : "",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <p className="font-crimson text-base text-gold/60 mt-2 italic">
            Hare Krishna 🌺
          </p>
        </div>
      </footer>
    </div>
  );
}
