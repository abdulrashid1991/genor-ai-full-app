import { useState, useRef, type ReactNode } from "react";
import { Trash2, Star } from "lucide-react";

/**
 * SwipeableCard Component
 * 
 * REFERENCE EXAMPLE - Card with swipe-to-reveal actions
 * 
 * Features:
 * - Left swipe: Reveals delete action (red)
 * - Right swipe: Reveals favorite action (green)
 * - Smooth spring animation
 * - Touch-optimized
 * - Threshold-based trigger
 * 
 * Usage:
 * <SwipeableCard
 *   onDelete={() => console.log("Delete")}
 *   onFavorite={() => console.log("Favorite")}
 * >
 *   <div>Card content</div>
 * </SwipeableCard>
 * 
 * Pattern:
 * - Wrap any card content
 * - Swipe left > 100px: Delete
 * - Swipe right > 100px: Favorite
 * - Returns to center if not enough swipe
 */

interface SwipeableCardProps {
  children: ReactNode;
  onDelete?: () => void;
  onFavorite?: () => void;
  threshold?: number; // Pixels to swipe before triggering action
}

export default function SwipeableCard({
  children,
  onDelete,
  onFavorite,
  threshold = 100,
}: SwipeableCardProps) {
  const [swipeDistance, setSwipeDistance] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    setIsSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;

    const currentX = e.touches[0].clientX;
    const distance = currentX - startX.current;
    setSwipeDistance(distance);
  };

  const handleTouchEnd = () => {
    setIsSwiping(false);

    // Left swipe (delete)
    if (swipeDistance < -threshold && onDelete) {
      onDelete();
    }
    // Right swipe (favorite)
    else if (swipeDistance > threshold && onFavorite) {
      onFavorite();
    }

    // Reset position
    setSwipeDistance(0);
  };

  const showDeleteAction = swipeDistance < -20;
  const showFavoriteAction = swipeDistance > 20;

  return (
    <div
      className="relative! overflow-hidden! bg-surface! rounded-lg! border! border-border!"
      data-testid="swipeable-card"
    >
      {/* Left Action (Delete) - Visible when swiping left */}
      {showDeleteAction && (
        <div className="absolute! inset-0! bg-status-error! flex! items-center! justify-end! px-6!">
          <Trash2 className="w-6! h-6! text-content-inverse!" />
        </div>
      )}

      {/* Right Action (Favorite) - Visible when swiping right */}
      {showFavoriteAction && (
        <div className="absolute! inset-0! bg-status-success! flex! items-center! justify-start! px-6!">
          <Star className="w-6! h-6! text-content-inverse!" />
        </div>
      )}

      {/* Card Content */}
      <div
        ref={cardRef}
        className="relative! bg-surface! transition-transform! duration-200!"
        style={{
          transform: `translateX(${swipeDistance}px)`,
          transition: isSwiping ? "none" : "transform 0.3s ease-out",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid="swipeable-card-content"
      >
        {children}
      </div>
    </div>
  );
}
