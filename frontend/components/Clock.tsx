"use client";

import { useEffect, useState } from "react";
import styles from "./clock.module.css";
import clsx from "clsx";

const MODE_CLASS: Record<ClockMode, string> = {
  red: styles.red,
  blue: styles.blue,
} as const;

type ClockMode = keyof typeof MODE_CLASS;

type ClockProps = {
  mode?: ClockMode;
};

function formatTime(date: Date) {
  return date.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function Clock({ mode = "blue" }: ClockProps) {
  const [time, setTime] = useState(() => formatTime(new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatTime(new Date()));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div 
        className={clsx(
            styles.clock,
            MODE_CLASS[mode]
        )}
    >
      {time}
    </div>
  );
}
