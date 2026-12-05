import { useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import ProductImage from "../common/ProductImage";

export default function ProductGallery({ images = [], productName = "Appliance" }) {
  const safeImages = images.length ? images : [""];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[12px] border border-bone bg-surface">
        <div
          onClick={() => setZoomed((z) => !z)}
          className={`cursor-zoom-in transition-transform duration-200 ${
            zoomed ? "scale-125 cursor-zoom-out" : "scale-100"
          }`}
        >
          <ProductImage
            src={safeImages[activeIndex]}
            alt={`${productName} view ${activeIndex + 1}`}
            aspectClass="aspect-[4/3]"
            priority
          />
        </div>
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? "Zoom out image" : "Zoom in image"}
          className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-[8px] border border-bone bg-surface/90 text-ink shadow-sm hover:bg-surface cursor-pointer"
        >
          {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
        </button>
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setZoomed(false);
              }}
              aria-label={`View thumbnail ${idx + 1}`}
              className={`w-20 shrink-0 overflow-hidden rounded-[8px] border transition-colors cursor-pointer ${
                activeIndex === idx
                  ? "border-primary ring-1 ring-primary"
                  : "border-bone hover:border-muted"
              }`}
            >
              <ProductImage
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                aspectClass="aspect-[4/3]"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
