"use client"

import { useMemo, useState } from "react"

type Props = {
  images: string[]
}

export default function ProductGallery({ images }: Props) {
  const items = useMemo(() => {
    const cleaned = (images || []).filter(Boolean)
    return cleaned.length > 0 ? cleaned : ["/placeholder.png"]
  }, [images])

  const [active, setActive] = useState(0)

  const goPrev = () => {
    setActive((idx) => (idx - 1 + items.length) % items.length)
  }

  const goNext = () => {
    setActive((idx) => (idx + 1) % items.length)
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-[#f1f1f6] p-4">
        <div className="aspect-[4/3] overflow-hidden rounded-xl bg-white">
          <img src={items[active]} className="h-full w-full object-cover" />
        </div>
        {items.length > 1 && (
          <>
            <button
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm shadow-md"
            >
              ‹
            </button>
            <button
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm shadow-md"
            >
              ›
            </button>
          </>
        )}
      </div>

      {items.length > 1 && (
        <div className="grid grid-cols-6 gap-2">
          {items.slice(0, 12).map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              onClick={() => setActive(idx)}
              className={`aspect-square overflow-hidden rounded-lg border bg-white ${
                idx === active ? "border-slate-900" : "border-slate-200"
              }`}
              aria-label={`Image ${idx + 1}`}
            >
              <img src={src} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
