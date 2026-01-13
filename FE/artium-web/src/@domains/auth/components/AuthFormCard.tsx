// react
import { ReactNode } from "react";

type AuthFormCardProps = {
  children: ReactNode;
};

export const AuthFormCard = ({ children }: AuthFormCardProps) => {
  // -- render --
  return (
    <div className="mx-auto flex w-full max-w-[520px] flex-col space-y-4 rounded-[32px] bg-white px-8 py-8 text-black shadow-artium-xl sm:px-10 lg:space-y-6 lg:px-12 lg:py-12">
      {children}
    </div>
  );
};
