import { redirect } from "next/navigation";

/**
 * Analytics deixou de ser tela própria: os gráficos viraram cartões do painel,
 * onde cada um escolhe se quer vê-los. O endereço fica de pé porque links
 * antigos e favoritos continuam apontando para cá.
 */
export default function AnalyticsPage() {
  redirect("/dashboard");
}
