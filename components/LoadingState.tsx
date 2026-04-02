"use client";
import { Progress } from "@/components/ui/progress";

interface LoadingStateProps {
  step: string;
  current: number;
  total: number;
}

export function LoadingState({ step, current, total }: LoadingStateProps) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-16 px-6">
      {/* Spinner */}
      <div className="relative w-16 h-16">
        <svg
          className="animate-spin w-16 h-16"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="#d8d0c4"
            strokeWidth="5"
          />
          <path
            d="M32 4a28 28 0 0 1 28 28"
            stroke="#c8401a"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-mono font-bold text-[#c8401a]">{percent}%</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md">
        <Progress value={percent} />
        <div className="flex justify-between mt-2 text-xs text-[#7a7265] font-mono">
          <span>{current} / {total}</span>
          <span>{percent}%</span>
        </div>
      </div>

      {/* Step description */}
      <div className="max-w-md text-center">
        <p className="text-sm text-[#0d1117] font-medium leading-relaxed">
          {step || "Iniciando análisis…"}
        </p>
        <p className="mt-2 text-xs text-[#7a7265]">
          Consultando OpenAlex. El tiempo depende del número de obras y citas.
        </p>
      </div>

      {/* Steps indicator */}
      <div className="w-full max-w-md rounded-xl border border-[#d8d0c4] bg-[#faf6f0] p-4">
        <p className="text-xs font-semibold text-[#7a7265] uppercase tracking-wider mb-3">Proceso</p>
        <ol className="space-y-2">
          {[
            "Recuperar perfil del investigador",
            "Obtener obras publicadas",
            "Calcular coautores",
            "Analizar citas obra por obra",
            "Clasificar en Tipo A, B y C",
          ].map((s, i) => {
            const stepNum = i + 1;
            const stepsTotal = 5;
            // Heuristic: map progress % to steps
            const stepDone = current / Math.max(total, 1) > (i / stepsTotal);
            const stepCurrent =
              current / Math.max(total, 1) >= (i / stepsTotal) &&
              current / Math.max(total, 1) < ((i + 1) / stepsTotal);

            return (
              <li key={s} className="flex items-center gap-3">
                <span
                  className={`flex-shrink-0 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center font-mono ${
                    stepDone
                      ? "bg-[#1a6b3c] text-white"
                      : stepCurrent
                      ? "bg-[#c8401a] text-white animate-pulse"
                      : "bg-[#e8e2d8] text-[#7a7265]"
                  }`}
                >
                  {stepDone ? "✓" : stepNum}
                </span>
                <span
                  className={`text-xs ${
                    stepDone
                      ? "text-[#1a6b3c] font-medium"
                      : stepCurrent
                      ? "text-[#c8401a] font-semibold"
                      : "text-[#7a7265]"
                  }`}
                >
                  {s}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
