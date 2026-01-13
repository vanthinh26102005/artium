// react
import { type ReactNode } from "react";

type AuthShellProps = {
  children: ReactNode;
};

export const AuthShell = ({ children }: AuthShellProps) => {
  return (
    <div className="relative min-h-full overflow-x-hidden bg-black px-4 py-12 text-white sm:px-6 lg:px-10">
      <div className="fixed inset-0 z-0 bg-[url('/images/auth/background.webp')] bg-cover bg-center" />
      <div className="fixed inset-0 z-10 bg-black/70" />
      <p className="pointer-events-none fixed -left-[5%] top-[60%] z-20 hidden w-[60%] -rotate-[15deg] font-monument-grotes text-[48px] uppercase leading-[0.9] tracking-[0.1em] text-white/90 md:block lg:text-[140px] 2xl:text-[200px] 3xl:text-[250px]">
        Join the new art world
      </p>
      <p className="pointer-events-none fixed -right-[6%] top-[13%] z-20 hidden w-[60%] rotate-[15deg] text-right font-monument-grotes text-[48px] uppercase leading-[0.9] tracking-[0.1em] text-white/90 md:block lg:text-[140px] 2xl:text-[200px] 3xl:text-[250px]">
        Join the new art world
      </p>
      <div className="relative z-30 flex min-h-full items-start justify-center pt-20 pb-12">
        {children}
      </div>
    </div>
  );
};
