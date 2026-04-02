export function TypeLegend() {
  const types = [
    {
      label: "Tipo A",
      color: "#1a6b3c",
      bg: "#edf6f1",
      border: "#1a6b3c",
      desc: "Completamente independiente. Ningún autor del artículo citante es coautor del trabajo citado. Las de mayor valor en la evaluación SNII.",
    },
    {
      label: "Tipo B",
      color: "#1a508a",
      bg: "#eef3fb",
      border: "#1a508a",
      desc: "Sin autocita directa. Puede haber coautores compartidos, pero el investigador evaluado NO es autor del artículo citante. Incluye a las Tipo A.",
    },
    {
      label: "Tipo C",
      color: "#8b2252",
      bg: "#faedf4",
      border: "#8b2252",
      desc: "Autocita. El investigador evaluado es autor tanto del artículo citante como del citado.",
    },
  ];

  return (
    <div className="rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] p-5">
      <h3 className="text-sm font-semibold text-[#7a7265] uppercase tracking-wider mb-4">
        Clasificación de citas SNII
      </h3>
      <div className="flex flex-col gap-3">
        {types.map((t) => (
          <div
            key={t.label}
            className="flex items-start gap-3 rounded-xl p-3"
            style={{ background: t.bg, border: `1px solid ${t.border}22` }}
          >
            <span
              className="mt-0.5 flex-shrink-0 w-16 text-center rounded-full px-2 py-0.5 text-xs font-bold font-mono"
              style={{ background: t.color, color: "#fff" }}
            >
              {t.label}
            </span>
            <p className="text-xs text-[#0d1117] leading-relaxed">{t.desc}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-[#7a7265] leading-relaxed">
        Relación garantizada: <span className="font-mono">Total ≥ Tipo B ≥ Tipo A</span>
      </p>
    </div>
  );
}
