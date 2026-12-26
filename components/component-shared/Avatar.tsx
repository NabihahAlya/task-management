"use client";

import { useState } from "react";
import Image from "next/image";

export default function Avatar({ name, image, className = "size-8" }: { name: string; image?: string | null; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);

  if (image && failed !== image) {
    return <Image src={image} alt={name} title={name} width={40} height={40} unoptimized referrerPolicy="no-referrer" onError={() => setFailed(image)} className={`${className} shrink-0 rounded-full object-cover ring-2 ring-white`} />;
  }
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
  return (
    <span role="img" aria-label={name} title={name} className={`${className} shrink-0 inline-flex items-center justify-center rounded-full bg-brand-orange-light text-brand-orange-dark body-sm font-bold ring-2 ring-white`}>
      {initials}
    </span>
  );
}
