import * as React from "react";
import { cn } from "@/lib/utils";

// O Button vive num arquivo client próprio (usa useFormStatus para travar o duplo envio).
export { Button, buttonVariants, type ButtonProps } from "./button";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)} {...props} />;
}

/**
 * Etiqueta de situação. A cor (cadastrável pelo usuário) fica no ponto e na borda;
 * o texto usa a cor de primeiro plano do tema. Pintar o texto com a cor crua
 * reprovava no contraste — um azul escuro sobre o fundo escuro ficava ilegível.
 */
export function Badge({ className, color, children }: { className?: string; color?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium text-foreground", className)}
      style={color ? { borderColor: color, backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)` } : undefined}
    >
      {color && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />}
      {children}
    </span>
  );
}

/** Aviso inline de erro/sucesso — usado para devolver o resultado de uma ação ao usuário. */
export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: React.ReactNode }) {
  const styles = {
    error: "border-destructive/30 bg-destructive/5 text-destructive",
    success: "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400",
    info: "border-input bg-muted text-foreground",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-md border px-3 py-2 text-sm", styles)}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
}
