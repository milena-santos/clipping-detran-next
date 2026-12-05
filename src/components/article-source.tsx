"use client";

import { useState } from "react";
import Image from "next/image";

function SourceIcon({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return null;
  }

  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      unoptimized
      onError={() => setFailed(true)}
      className="size-4 shrink-0 rounded-sm object-contain"
    />
  );
}

export function ArticleSource({
  name,
  icon,
}: {
  name: string;
  icon: string | null;
}) {
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-xs text-text-muted">
      {icon?.startsWith("data:image/png;base64,") && (
        <SourceIcon key={icon} src={icon} />
      )}
      <span className="truncate" title={name}>
        {name}
      </span>
    </p>
  );
}
