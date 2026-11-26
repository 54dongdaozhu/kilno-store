"use client";

import { useState } from "react";

export default function Gallery({ images }: { images: readonly { src: string; alt: string }[] }) {
  const [active, setActive] = useState(0);
  const img = images[active];
  return (
    <div className="gallery">
      <div className="gallery-main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={img.src} src={img.src} alt={img.alt} width={1024} height={1024} fetchPriority="high" />
      </div>
      <div className="thumbs" role="tablist" aria-label="Product images">
        {images.map((im, i) => (
          <button
            key={im.src}
            id={`thumb-${i}`}
            className="thumb"
            aria-current={i === active}
            aria-label={`Show image ${i + 1}`}
            onClick={() => setActive(i)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={im.src} alt="" width={76} height={76} loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
