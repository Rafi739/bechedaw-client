"use client";

import Image from "next/image";
import { useState } from "react";

type ListingImageProps = {
  src: string | undefined;
  alt: string;
};

export function ListingImage({ src, alt }: ListingImageProps) {
  const [unavailable, setUnavailable] = useState(false);

  if (!src || unavailable) {
    return (
      <div
        className="product-art product-art-image-unavailable"
        role="img"
        aria-label={src ? "Listing image unavailable" : "No listing image available"}
      >
        <span>Image unavailable</span>
      </div>
    );
  }

  return (
    <div className="product-art product-art-listing">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 680px) 50vw, (max-width: 900px) 50vw, 25vw"
        unoptimized
        onError={() => setUnavailable(true)}
        className="listing-image"
      />
    </div>
  );
}
