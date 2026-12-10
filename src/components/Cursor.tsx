import { useEffect, useRef } from "react";
import "./styles/Cursor.css";
import gsap from "gsap";

const COLORS = ["#e0d4ff", "#c7a9ff", "#f9a8d4", "#ffffff", "#ddb4ff", "#fbcfe8"];
const TYPES = ["dot", "star", "plus", "dot", "star", "star"] as const;

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let hover = false;
    let lastSpawn = 0;
    let frame = 0;
    let tick = 0;
    const cursor = cursorRef.current!;
    const trail = trailRef.current!;
    const mousePos = { x: 0, y: 0 };
    const cursorPos = { x: 0, y: 0 };
    const prevPos = { x: 0, y: 0 };

    const spawnSpark = (x: number, y: number, force = false) => {
      const now = performance.now();
      if (!force && now - lastSpawn < 40) return;
      lastSpawn = now;

      const dist = Math.hypot(x - prevPos.x, y - prevPos.y);
      if (!force && dist < 3) return;
      prevPos.x = x;
      prevPos.y = y;

      const count = dist > 36 ? 4 : dist > 16 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const spark = document.createElement("span");
        const type = TYPES[Math.floor(Math.random() * TYPES.length)];
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const size =
          type === "star"
            ? 8 + Math.random() * 10
            : type === "plus"
              ? 7 + Math.random() * 6
              : 3 + Math.random() * 5;

        const angle = Math.random() * Math.PI * 2;
        const wave = 22 + Math.random() * 48;
        const dx = Math.cos(angle + tick * 0.18) * wave;
        const dy =
          Math.sin(angle * 1.35 + tick * 0.14) * wave -
          (12 + Math.random() * 28);
        const life = 0.75 + Math.random() * 0.75;
        const rot = `${(Math.random() * 260 - 130).toFixed(1)}deg`;

        spark.className = `cursor-spark cursor-spark--${type}`;
        spark.style.left = `${x + (Math.random() * 10 - 5)}px`;
        spark.style.top = `${y + (Math.random() * 10 - 5)}px`;
        spark.style.setProperty("--spark-size", `${size}px`);
        spark.style.setProperty("--spark-color", color);
        spark.style.setProperty("--dx", `${dx.toFixed(1)}px`);
        spark.style.setProperty("--dy", `${dy.toFixed(1)}px`);
        spark.style.setProperty("--rot", rot);
        spark.style.setProperty("--life", `${life.toFixed(2)}s`);

        trail.appendChild(spark);
        window.setTimeout(() => spark.remove(), life * 1000 + 50);
      }
    };

    const onMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
      if (!hover) spawnSpark(e.clientX, e.clientY);
    };

    document.addEventListener("mousemove", onMove);

    const loop = () => {
      tick += 1;
      if (!hover) {
        const delay = 5;
        cursorPos.x += (mousePos.x - cursorPos.x) / delay;
        cursorPos.y += (mousePos.y - cursorPos.y) / delay;
        const wobbleX = Math.sin(tick * 0.08) * 2.4;
        const wobbleY = Math.cos(tick * 0.11) * 2.4;
        gsap.set(cursor, {
          x: cursorPos.x + wobbleX,
          y: cursorPos.y + wobbleY,
        });

        if (tick % 12 === 0 && (mousePos.x || mousePos.y)) {
          spawnSpark(
            mousePos.x + Math.sin(tick * 0.22) * 12,
            mousePos.y + Math.cos(tick * 0.19) * 12,
            true
          );
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const overHandlers: Array<{
      el: HTMLElement;
      over: (e: MouseEvent) => void;
      out: () => void;
    }> = [];

    document.querySelectorAll("[data-cursor]").forEach((item) => {
      const element = item as HTMLElement;
      const over = (e: MouseEvent) => {
        const target = e.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();

        if (element.dataset.cursor === "icons") {
          cursor.classList.add("cursor-icons");
          gsap.to(cursor, { x: rect.left, y: rect.top, duration: 0.1 });
          cursor.style.setProperty("--cursorH", `${rect.height}px`);
          hover = true;
        }
        if (element.dataset.cursor === "disable") {
          cursor.classList.add("cursor-disable");
        }
      };
      const out = () => {
        cursor.classList.remove("cursor-disable", "cursor-icons");
        hover = false;
      };
      element.addEventListener("mouseover", over);
      element.addEventListener("mouseout", out);
      overHandlers.push({ el: element, over, out });
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousemove", onMove);
      overHandlers.forEach(({ el, over, out }) => {
        el.removeEventListener("mouseover", over);
        el.removeEventListener("mouseout", out);
      });
      trail.innerHTML = "";
    };
  }, []);

  return (
    <>
      <div className="cursor-trail" ref={trailRef} aria-hidden="true" />
      <div className="cursor-main" ref={cursorRef} />
    </>
  );
};

export default Cursor;
