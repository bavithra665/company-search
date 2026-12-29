import { useEffect, useRef } from "react";

interface NetworkDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export function CompanyNetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) {
      return;
    }
    const contextElement = canvasElement.getContext("2d");
    if (!contextElement) {
      return;
    }
    const canvas = canvasElement;
    const context = contextElement;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionPreference.matches;
    let animationFrame: number | null = null;
    let dots: NetworkDot[] = [];
    let pointer: { x: number; y: number } | null = null;
    let pointerTarget: { x: number; y: number } | null = null;
    let width = 0;
    let height = 0;
    let lastFrameTime = 0;

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = width < 600 ? 36 : 105;
      const columns = Math.max(1, Math.round(Math.sqrt((count * width) / height)));
      const rows = Math.ceil(count / columns);
      const cellWidth = width / columns;
      const cellHeight = height / rows;
      dots = Array.from({ length: count }, (_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        return {
          x: (column + 0.2 + Math.random() * 0.6) * cellWidth,
          y: (row + 0.2 + Math.random() * 0.6) * cellHeight,
          vx: (Math.random() - 0.5) * 0.012,
          vy: (Math.random() - 0.5) * 0.012,
          radius: 1.6 + Math.random() * 1.2,
          color: Math.random() > 0.48 ? "#4A7FA7" : "#B3CFE5",
        };
      });
      pointer = null;
      pointerTarget = null;
      draw();
      startAnimation();
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      const connectionDistance = width < 600 ? 122 : 150;

      for (let first = 0; first < dots.length; first += 1) {
        const from = dots[first];
        for (let second = first + 1; second < dots.length; second += 1) {
          const to = dots[second];
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const distance = Math.hypot(dx, dy);
          if (distance > connectionDistance) {
            continue;
          }

          const middleX = (from.x + to.x) / 2;
          const middleY = (from.y + to.y) / 2;
          const cursorDistance = pointer
            ? Math.hypot(middleX - pointer.x, middleY - pointer.y)
            : Number.POSITIVE_INFINITY;
          const cursorStrength = Math.max(0, 1 - cursorDistance / 260);
          const distanceStrength = 1 - distance / connectionDistance;
          context.strokeStyle = `rgba(74, 127, 167, ${0.09 + distanceStrength * 0.14 + cursorStrength * 0.32})`;
          context.lineWidth = 0.75 + cursorStrength * 0.85;
          context.beginPath();
          context.moveTo(from.x, from.y);
          context.lineTo(to.x, to.y);
          context.stroke();
        }
      }

      for (const dot of dots) {
        const cursorDistance = pointer ? Math.hypot(dot.x - pointer.x, dot.y - pointer.y) : Infinity;
        const cursorStrength = Math.max(0, 1 - cursorDistance / 220);
        context.beginPath();
        context.fillStyle = dot.color;
        context.globalAlpha = 0.58 + cursorStrength * 0.34;
        context.shadowColor = dot.color;
        context.shadowBlur = cursorStrength * 14;
        context.arc(dot.x, dot.y, dot.radius + cursorStrength * 1.1, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      context.shadowBlur = 0;
    }

    function animate(time: number) {
      animationFrame = null;
      if (reducedMotion || document.hidden) {
        return;
      }

      const delta = Math.min(time - lastFrameTime || 16, 40);
      lastFrameTime = time;
      if (pointer && pointerTarget) {
        const follow = 1 - Math.exp(-delta / 65);
        pointer.x += (pointerTarget.x - pointer.x) * follow;
        pointer.y += (pointerTarget.y - pointer.y) * follow;
      }

      for (const dot of dots) {
        if (pointer) {
          const dx = pointer.x - dot.x;
          const dy = pointer.y - dot.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 1 && distance < 260) {
            const strength = 0.0000015 * delta;
            dot.vx += (dx / distance) * strength;
            dot.vy += (dy / distance) * strength;
          }
        }

        const damping = Math.pow(0.995, delta / 16);
        dot.vx = Math.max(-0.03, Math.min(0.03, dot.vx * damping));
        dot.vy = Math.max(-0.03, Math.min(0.03, dot.vy * damping));
        dot.x += dot.vx * delta;
        dot.y += dot.vy * delta;
        if (dot.x < -5) dot.x = width + 5;
        if (dot.x > width + 5) dot.x = -5;
        if (dot.y < -5) dot.y = height + 5;
        if (dot.y > height + 5) dot.y = -5;
      }

      draw();
      startAnimation();
    }

    function startAnimation() {
      if (!reducedMotion && !document.hidden && animationFrame === null) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    }

    function onMotionPreferenceChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      if (reducedMotion) {
        pointer = null;
        pointerTarget = null;
      }
      if (reducedMotion && animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
      draw();
      startAnimation();
    }

    function onVisibilityChange() {
      if (document.hidden && animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      } else {
        lastFrameTime = 0;
        draw();
        startAnimation();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion || event.pointerType === "touch") {
        return;
      }
      pointerTarget = { x: event.clientX, y: event.clientY };
      if (!pointer) {
        pointer = pointerTarget;
      }
    }

    function onPointerLeave() {
      pointer = null;
      pointerTarget = null;
    }

    motionPreference.addEventListener("change", onMotionPreferenceChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerleave", onPointerLeave);
    resizeCanvas();

    return () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return <canvas aria-hidden="true" className="company-network-canvas" ref={canvasRef} />;
}
