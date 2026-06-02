import Link from "next/link";

export function BrandMark() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 text-primary">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-[#fff3ef] shadow-sm ring-1 ring-[rgba(144,111,107,0.14)]">
        <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
          <path
            d="M33 8c7 0 13 5 13 12 0 5-3 9-7 12-4 3-7 7-8 12-1 5-6 12-14 12-8 0-13-6-13-13 0-7 4-13 10-18 5-4 10-8 15-13 1-2 2-4 4-4Z"
            fill="#a61c0d"
          />
          <path
            d="M34 6c5 1 9 4 12 9 1 2 3 4 5 4 1 0 2 1 2 2s-1 2-2 2c-3 0-6-1-9-4-3-2-5-5-8-8-1-1-2-3-2-4 0-1 1-1 2-1Z"
            fill="#2f8d4f"
          />
          <path d="M16 43c7 3 16 2 24-2" stroke="#ffe1d8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-black tracking-tight sm:text-xl">Choo Choo Chilli</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-secondary sm:text-xs">
          Homemade with passion
        </span>
      </span>
    </Link>
  );
}
