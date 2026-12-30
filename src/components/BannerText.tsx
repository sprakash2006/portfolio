// White one-liner along the bottom of a project banner, on a fade to black so it stays readable
export default function BannerText({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/80 to-transparent px-2 pb-3 pt-8 text-center font-display text-sm font-bold leading-tight tracking-[-0.01em] text-balance text-white sm:text-xl md:text-base md:pb-3.5 md:pt-14 lg:text-[22px]">
      {children}
    </span>
  );
}
