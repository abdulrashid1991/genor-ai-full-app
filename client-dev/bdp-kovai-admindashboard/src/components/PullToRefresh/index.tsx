import { useState, useRef, type ReactNode } from "react";

/**
 * PullToRefresh Component
 * 
 * REFERENCE EXAMPLE - Native-like pull-to-refresh gesture
 * 
 * Features:
 * - Detects pull-down gesture on scroll container
 * - Shows loading spinner at top when pulled
 * - Triggers onRefresh callback when released
 * - Smooth spring animation
 * - Touch-optimized
 * 
 * Usage:
 * <PullToRefresh onRefresh={handleRefresh}>
 *   <div>Your scrollable content</div>
 * </PullToRefresh>
 * 
 * Pattern:
 * - Wrap scrollable content
 * - onRefresh returns Promise or void
 * - Loading state shown until promise resolves
 */

interface PullToRefreshProps {
  children: ReactNode;
  onRefresh: () => Promise<void> | void;
  threshold?: number; // Pixels to pull before triggering
}

export default function PullToRefresh({
  children,
  onRefresh,
  threshold = 80,
}: PullToRefreshProps) {
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    const container = containerRef.current;
    if (!container || container.scrollTop > 0) return;

    startY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const container = containerRef.current;
    if (!container || container.scrollTop > 0) return;

    const currentY = e.touches[0].clientY;
    const distance = currentY - startY.current;

    if (distance > 0) {
      setIsPulling(true);
      setPullDistance(Math.min(distance, threshold * 1.5));
    }
  };

  const handleTouchEnd = async () => {
    if (pullDistance >= threshold && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } catch (error) {
        console.error("Refresh failed:", error);
      } finally {
        setIsRefreshing(false);
      }
    }
    setIsPulling(false);
    setPullDistance(0);
  };

  const rotation = (pullDistance / threshold) * 360;

  return (
    <div className="relative! h-full!" data-testid="pull-to-refresh">
      {/* Pull Indicator */}
      {(isPulling || isRefreshing) && (
        <div
          className="absolute! top-0! left-0! right-0! flex! items-center! justify-center! transition-all! duration-200!"
          style={{ height: `${Math.min(pullDistance, threshold)}px` }}
        >
          <div
            className="w-8! h-8! border-3! border-brand-accent! border-t-transparent! rounded-full! transition-transform!"
            style={{
              transform: isRefreshing
                ? "rotate(0deg)"
                : `rotate(${rotation}deg)`,
              animation: isRefreshing ? "spin 1s linear infinite" : "none",
            }}
          />
        </div>
      )}

      {/* Scrollable Content */}
      <div
        ref={containerRef}
        className="h-full! overflow-y-auto! transition-transform! duration-200!"
        style={{
          transform: `translateY(${isPulling ? pullDistance : 0}px)`,
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid="pull-to-refresh-content"
      >
        {children}
      </div>

      {/* Spin animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
