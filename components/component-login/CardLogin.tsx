import Image from "next/image";

interface AuthCardLayoutProps {
  children: React.ReactNode;
  mode: "login" | "register" | "forgot";
  setMode: (mode: "login" | "register" | "forgot") => void;
  leftTitle: string;
  leftSubtitle: string;
  rightTitle: string;
  rightSubtitle: string;
  dotIndex: 1 | 2 | 3;
}

export default function CardLogin({ children, mode, setMode, leftTitle, leftSubtitle, rightTitle, rightSubtitle, dotIndex }: AuthCardLayoutProps) {
  return (
    <div className="w-full max-w-287.5 lg:min-h-160 bg-white rounded-3xl shadow-2xl border border-stone-200/40 flex flex-col lg:flex-row overflow-hidden items-stretch my-auto">
      <div className="w-full lg:w-137 p-6 sm:p-8 lg:p-12 relative bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex flex-col justify-between overflow-hidden border-r border-stone-100 shrink-0">
        <Image src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop" alt="Onetix Background" fill className="object-cover opacity-30 pointer-events-none" />
        <div className="relative z-10 space-y-3 lg:space-y-4 lg:mt-8">
          <h2 className="text-2xl lg:text-3xl font-bold text-brand-dark leading-tight whitespace-pre-line">{leftTitle}</h2>
          <p className="hidden lg:block body-text text-stone-600 leading-relaxed max-w-sm">{leftSubtitle}</p>
        </div>

        <div className="relative z-10 hidden lg:flex items-center space-x-2 mt-12">
          <div className={`h-1.5 rounded-full transition-all ${dotIndex === 1 ? "w-8 bg-brand-orange" : "w-4 bg-brand-navy/30"}`} />
          <div className={`h-1.5 rounded-full transition-all ${dotIndex === 2 ? "w-8 bg-brand-orange" : "w-4 bg-brand-navy/30"}`} />
          <div className={`h-1.5 rounded-full transition-all ${dotIndex === 3 ? "w-8 bg-brand-orange" : "w-4 bg-brand-navy/30"}`} />
        </div>
      </div>

      <div className={`flex-1 px-5 sm:px-8 lg:px-12 flex flex-col ${mode === "forgot" ? "pt-8 pb-8 lg:pt-24 lg:pb-10" : "py-5"}`}>
        {mode !== "forgot" && (
          <div className="w-full flex gap-8 border-b border-stone-200/60 mb-5">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`pb-2 body-lg font-semibold border-b-2 -mb-px transition-colors ${mode === tab ? "text-brand-orange border-brand-orange" : "text-stone-400 border-transparent hover:text-stone-600"}`}
              >
                {tab === "login" ? "Login" : "Daftar"}
              </button>
            ))}
          </div>
        )}

        <div className="w-full text-center mb-4 space-y-0.5">
          <p className="body-xl font-bold text-brand-dark">{rightTitle}</p>
          <p className="body-lg text-stone-500">{rightSubtitle}</p>
        </div>

        <div className="w-full flex flex-col gap-3">{children}</div>
      </div>
    </div>
  );
}
