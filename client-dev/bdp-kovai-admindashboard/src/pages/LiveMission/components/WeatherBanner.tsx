import { CloudLightning, Sun, Wind } from "lucide-react";
import { cn } from "@app/utils/cn";
import type { Weather } from "@app/api";

const COPY: Record<Weather, { title: string; text: string }> = {
  CLEAR: { title: "Clear skies", text: "Normal speed and discharge." },
  WINDY: { title: "Windy", text: "Battery drains 1.5x per unit flown." },
  STORMY: { title: "Storm", text: "Half speed, double battery drain. Hold take-offs; watch the point of no return." },
};

/** The weather the next tick's actions fly in. Turns dark and pulsing in a storm. */
export default function WeatherBanner({ weather, tick }: { weather: Weather; tick: number }) {
  const Icon = weather === "STORMY" ? CloudLightning : weather === "WINDY" ? Wind : Sun;
  const stormIn = tick < 100 ? 100 - tick : null;
  return (
    <div
      data-testid="weather-banner"
      data-weather={weather}
      className={cn(
        "rounded-md! border! px-4! py-3! flex! items-center! gap-4! transition-colors! duration-500!",
        weather === "STORMY" && "bg-[#1e1b4b]! border-[#4c1d95]! text-white! storm-banner!",
        weather === "WINDY" && "bg-[#fffbeb]! border-[#fcd34d]! text-[#78350f]!",
        weather === "CLEAR" && "bg-[#ecfdf5]! border-[#a7f3d0]! text-[#064e3b]!",
      )}
    >
      <Icon className={cn("w-8! h-8! flex-shrink-0!", weather === "STORMY" && "animate-pulse! text-[#c4b5fd]!")} />
      <div className="flex-1! min-w-0!">
        <div className="text-base! font-bold! font-display!">
          {COPY[weather].title} <span className="font-mono! text-xs! opacity-70! ml-2!">{weather}</span>
        </div>
        <div className="text-sm! opacity-90!">{COPY[weather].text}</div>
      </div>
      <div className="text-xs! text-right! opacity-80! hidden! sm:block!">
        Forced storm: ticks 100–150
        {stormIn !== null && <div className="font-mono!">in {stormIn} ticks</div>}
      </div>
    </div>
  );
}
