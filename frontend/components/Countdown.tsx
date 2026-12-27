"use client";
import { useEffect, useState } from "react";
const labels = ["Ngày", "Giờ", "Phút", "Giây"];
function remaining(date: string, time: string) {
  const target = new Date(
    date + "T" + (time || "00:00") + ":00+07:00",
  ).getTime();
  if (!Number.isFinite(target)) return null;
  const n = Math.max(0, Math.floor((target - Date.now()) / 1000));
  return [
    Math.floor(n / 86400),
    Math.floor((n % 86400) / 3600),
    Math.floor((n % 3600) / 60),
    n % 60,
  ];
}
export default function Countdown({
  date,
  time,
}: {
  date: string;
  time: string;
}) {
  const [value, setValue] = useState<number[] | null>(null);
  useEffect(() => {
    const tick = () => setValue(remaining(date, time));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [date, time]);
  if (!value) return null;
  return (
    <div
      className="countdown grid grid-cols-4"
      aria-label="Đếm ngược tới ngày cưới"
    >
      {value.map((n, i) => (
        <div key={labels[i]}>
          <b>{String(n).padStart(2, "0")}</b>
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
