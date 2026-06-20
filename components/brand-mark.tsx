import Link from "next/link";

export function BrandMark() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 text-primary" aria-label="Choo Choo Chilli home">
      <img
        src="/brand/badge-color-portable.svg"
        alt="Choo Choo Chilli"
        className="h-16 w-16 rounded-full shadow-sm ring-1 ring-[rgba(144,111,107,0.14)] sm:h-20 sm:w-20"
      />
      <span className="flex flex-col leading-none">
        <span className="text-base font-black tracking-tight sm:text-xl">Choo Choo Chilli</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-secondary sm:text-xs">
          Homemade with passion
        </span>
      </span>
    </Link>
  );
}
