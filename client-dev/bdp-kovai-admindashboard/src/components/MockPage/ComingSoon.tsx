import { useNavigate } from "react-router";
import { Home, ArrowLeft, Clock } from "lucide-react";
import AppRoutes from "@app/routes/routes";

export default function ComingSoon() {
  const navigate = useNavigate();

  const firstPath = AppRoutes.filter((x) => x.path && !x.to)
    ? AppRoutes.filter((x) => x.path && !x.to)?.[0].path
    : "";
  return (
    <main
      className="min-h-screen! bg-gradient-to-b! from-surface! to-surface-elevated! flex! items-center! justify-center! p-4! md:p-6!"
      data-testid="comingsoon-page"
    >
      <div className="max-w-2xl! w-full! mx-auto!">
        <div className="flex! flex-col! items-center! gap-8! md:gap-12! py-8! md:py-12!">
          {/* Animated Icon Container */}
          <div className="relative! animate-pulse!">
            {/* Background glow circles */}
            <div className="absolute! inset-0! flex! items-center! justify-center!">
              <div className="w-48! h-48! md:w-64! md:h-64! bg-brand-accent/5! rounded-full! animate-pulse!" />
            </div>
            <div className="absolute! inset-0! flex! items-center! justify-center!">
              <div className="w-32! h-32! md:w-48! md:h-48! bg-brand-accent/10! rounded-full! animate-pulse!" />
            </div>

            {/* Clock Icon */}
            <div className="relative! flex! items-center! justify-center! w-48! h-48! md:w-64! md:h-64!">
              <div className="absolute! inset-0! bg-gradient-to-br! from-brand-accent/20! to-brand-accent/10! rounded-full! blur-3xl!" />
              <Clock
                size={120}
                className="relative! text-brand-accent! stroke-[1.5]! transition-transform! hover:scale-110!"
                strokeWidth={1.5}
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex! flex-col! items-center! gap-4! md:gap-6! text-center!">
            {/* Heading */}
            <p className="text-4xl! md:text-5xl! lg:text-6xl! font-bold! bg-gradient-to-br! from-brand-accent! via-brand-accent! to-brand-accent! bg-clip-text! text-transparent! overflow-visible">
              Coming Soon
            </p>
            <p className="text-base! md:text-lg! text-black! max-w-md! leading-relaxed!">
              This page is yet to be generated.
            </p>
            {/* Message */}
            {/* <div className="flex! flex-col! items-center! gap-2! md:gap-3!">
              <h2 className="text-xl! md:text-2xl! lg:text-3xl! font-semibold! text-content!">
                Page yet to be generated
              </h2>
              <p className="text-base! md:text-lg! text-content-secondary! max-w-md! leading-relaxed!">
                This page is yet to be generated. Our team is working on bringing you an amazing
                experience. Please check back soon!
              </p> 
            </div>*/}

            {/* Action Buttons */}
            <div className="flex! flex-wrap! gap-3! md:gap-4! justify-center! mt-4! md:mt-6!">
              {/* Primary Button - Go Home */}
              <button
                onClick={() => navigate(firstPath || "/")}
                className="inline-flex! items-center! gap-2! px-6! py-3! bg-brand-accent! text-content-inverse! font-semibold! rounded-lg! shadow-sm! hover:opacity-90! focus:outline-none! focus:ring-2! focus:ring-brand-accent! focus:ring-offset-2! transition-all! duration-200!"
                data-testid="comingsoon-home-btn"
              >
                <Home size={20} />
                <span>Go to Home</span>
              </button>

              {/* Secondary Button - Go Back */}
              <button
                onClick={() => navigate(-1)}
                className="inline-flex! items-center! gap-2! px-6! py-3! bg-surface-elevated! text-content! font-semibold! border! border-border! rounded-lg! shadow-sm! hover:bg-surface-overlay! focus:outline-none! focus:ring-2! focus:ring-brand-accent! focus:ring-offset-2! transition-all! duration-200!"
                data-testid="comingsoon-back-btn"
              >
                <ArrowLeft size={20} />
                <span>Go Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
