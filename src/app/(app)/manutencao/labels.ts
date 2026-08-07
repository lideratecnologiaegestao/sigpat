export const MAINT_STATUS: Record<string, { label: string; color: string }> = {
  scheduled: { label: "Agendada", color: "#2563eb" },
  in_progress: { label: "Em andamento", color: "#d97706" },
  done: { label: "Concluída", color: "#16a34a" },
  canceled: { label: "Cancelada", color: "#6b7280" },
};

export const MAINT_TYPE: Record<string, string> = {
  repair: "Reparo", preventive: "Preventiva", inspection: "Inspeção", calibration: "Calibração", upgrade: "Upgrade",
};
