type AuthDividerProps = {
  text: string;
};

export const AuthDivider = ({ text }: AuthDividerProps) => {
  // -- render --
  return (
    <div className="my-3 flex items-center gap-3">
      <div className="h-px flex-1 bg-[#191414]/50" />
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#868686]">
        {text}
      </span>
      <div className="h-px flex-1 bg-[#191414]/50" />
    </div>
  );
};
