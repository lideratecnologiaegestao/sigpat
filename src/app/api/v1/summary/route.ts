import { NextResponse, type NextRequest } from "next/server";
import { apiAuth } from "@/lib/api-auth";
import { analytics } from "@/modules/analytics";
import { computeAlerts } from "@/modules/alerts";

export async function GET(req: NextRequest) {
  const auth = await apiAuth(req, "resumo:ler");
  if (!auth) return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  const [a, alerts] = await Promise.all([analytics(auth.orgId), computeAlerts(auth.orgId)]);
  return NextResponse.json({
    kpi: a.kpi,
    valores: {
      ativos: Number(a.value.assetsValue),
      imoveis: Number(a.value.realEstateValue),
      manutencao: Number(a.value.maintenanceCost),
    },
    porStatus: a.byStatus,
    porCategoria: a.byCategory,
    alertas: {
      total: alerts.total,
      devolucoesAtrasadas: alerts.overdueCheckins.length,
      estoqueBaixo: alerts.lowStock.length,
      licencasVencendo: alerts.expiringLicenses.length,
      manutencoesAtrasadas: alerts.overdueMaintenance.length,
    },
  });
}
