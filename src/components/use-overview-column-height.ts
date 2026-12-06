import { useLayoutEffect, useRef } from "react";

export function useOverviewColumnHeight(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const track = ref.current;
    if (!enabled || !track) {
      return;
    }

    const columns = Array.from(track.children);
    let frame = 0;
    let scrollTimer = 0;

    function fitVisibleColumn() {
      if (!track) {
        return;
      }
      frame = 0;
      if (track.scrollWidth <= track.clientWidth) {
        track.style.removeProperty("--overview-column-height");
        return;
      }

      const left = track.getBoundingClientRect().left;
      let visibleColumn: Element | undefined;
      let nearestDistance = Infinity;
      for (const column of columns) {
        const distance = Math.abs(column.getBoundingClientRect().left - left);
        if (distance < nearestDistance) {
          visibleColumn = column;
          nearestDistance = distance;
        }
      }
      if (visibleColumn) {
        const horizontalScrollbar = track.offsetHeight - track.clientHeight;
        const height = Math.ceil(visibleColumn.getBoundingClientRect().height);
        track.style.setProperty(
          "--overview-column-height",
          `${height + horizontalScrollbar}px`,
        );
      }
    }

    function scheduleFit() {
      if (!frame) {
        frame = requestAnimationFrame(fitVisibleColumn);
      }
    }

    function fitAfterSwipe() {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(scheduleFit, 120);
    }

    const observer = new ResizeObserver(scheduleFit);
    observer.observe(track);
    for (const column of columns) {
      observer.observe(column);
    }
    track.addEventListener("scroll", fitAfterSwipe, { passive: true });
    fitVisibleColumn();

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", fitAfterSwipe);
      window.clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      track.style.removeProperty("--overview-column-height");
    };
  }, [enabled]);

  return ref;
}
