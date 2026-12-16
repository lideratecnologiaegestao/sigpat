import "server-only";
import PDFDocument from "pdfkit";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { checkoutAcceptances, assets, people, organizations, movements } from "@/db/schema";
import { DEFAULT_TERM } from "@/lib/term";

export type TermData = {
  acc: typeof checkoutAcceptances.$inferSelect;
  asset?: { name: string; tag: string; serial: string | null };
  person?: { name: string; document: string | null; phone: string | null; email: string | null };
  org?: { name: string; document: string | null };
  expected?: Date | null;
};

export async function getTermData(orgId: number, acceptanceId: number): Promise<TermData | null> {
  const [acc] = await db.select().from(checkoutAcceptances)
    .where(and(eq(checkoutAcceptances.id, acceptanceId), eq(checkoutAcceptances.organizationId, orgId)));
  if (!acc) return null;
  const [[asset], [person], [org], [mov]] = await Promise.all([
    db.select({ name: assets.name, tag: sql<string>`coalesce(${assets.assetTag}, '(sem tombamento)')`, serial: assets.serial }).from(assets).where(and(eq(assets.id, acc.itemId), eq(assets.organizationId, orgId))),
    acc.assignedToId ? db.select({ name: people.name, document: people.document, phone: people.phone, email: people.email }).from(people).where(and(eq(people.id, acc.assignedToId), eq(people.organizationId, orgId))) : Promise.resolve([undefined]),
    db.select({ name: organizations.name, document: organizations.document }).from(organizations).where(eq(organizations.id, orgId)),
    acc.movementId ? db.select({ expected: movements.expectedReturn }).from(movements).where(and(eq(movements.id, acc.movementId), eq(movements.organizationId, orgId))) : Promise.resolve([undefined]),
  ]);
  return { acc, asset, person, org, expected: mov?.expected ?? null };
}

const fmt = (d: unknown) => (d ? new Date(d as string).toLocaleString("pt-BR") : "—");

const ESTADO: Record<string, string> = {
  good: "Bom — sem avarias", fair: "Regular — desgaste de uso", damaged: "Danificado",
  repair: "Precisa de reparo", discard: "Para descarte",
};

export async function generateTermPdf(orgId: number, acceptanceId: number): Promise<Buffer | null> {
  const data = await getTermData(orgId, acceptanceId);
  if (!data) return null;
  const { acc, asset, person, org, expected } = data;

  const doc = new PDFDocument({ size: "A4", margin: 56 });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  doc.fontSize(14).font("Helvetica-Bold").text(org?.name ?? "", { align: "center" });
  if (org?.document) doc.fontSize(9).font("Helvetica").text(`CNPJ: ${org.document}`, { align: "center" });
  doc.moveDown(1);
  doc.fontSize(13).font("Helvetica-Bold").text("TERMO DE RESPONSABILIDADE / EMPRÉSTIMO DE BEM", { align: "center" });
  doc.moveDown(1.2);

  const line = (k: string, v: string) => {
    doc.fontSize(10).font("Helvetica-Bold").text(`${k}: `, { continued: true }).font("Helvetica").text(v);
  };
  doc.fontSize(10);
  line("Responsável", person?.name ?? "—");
  if (person?.document) line("CPF", person.document);
  if (person?.phone) line("Telefone", person.phone);
  line("Bem", `${asset?.name ?? "—"} — etiqueta ${asset?.tag ?? "—"}${asset?.serial ? ` — série ${asset.serial}` : ""}`);
  line("Data de entrega", fmt(acc.acceptedAt));
  if (expected) line("Devolução prevista", fmt(expected));
  doc.moveDown(1);

  doc.fontSize(10).font("Helvetica").text(acc.eulaSnapshot || DEFAULT_TERM, { align: "justify", lineGap: 2 });
  doc.moveDown(3);

  if (acc.signatureUrl?.startsWith("data:image")) {
    try {
      const b64 = acc.signatureUrl.split(",")[1];
      const img = Buffer.from(b64, "base64");
      doc.image(img, doc.page.width / 2 - 75, doc.y, { width: 150 });
      doc.moveDown(5);
    } catch { /* assinatura inválida */ }
  }
  const cx = doc.page.width / 2;
  doc.moveTo(cx - 100, doc.y).lineTo(cx + 100, doc.y).stroke();
  doc.fontSize(9).fillColor("#000").text(person?.name ?? "Responsável", cx - 100, doc.y + 4, { width: 200, align: "center" });
  doc.fontSize(8).fillColor("#666").text(`Assinado em ${fmt(acc.acceptedAt)}`, cx - 100, doc.y + 2, { width: 200, align: "center" });

  // ---------------------------------------------------------------------
  // Baixa da devolução no MESMO documento: quem imprimir depois de devolvido
  // leva uma folha só com os dois atos, em vez de dois termos separados.
  // ---------------------------------------------------------------------
  if (acc.returnedAt) {
    doc.fillColor("#000");
    const topo = Math.min(doc.y + 24, doc.page.height - 210);
    doc.moveTo(56, topo).lineTo(doc.page.width - 56, topo).dash(3, { space: 2 }).stroke().undash();

    doc.y = topo + 14;
    doc.x = 56;
    doc.fontSize(12).font("Helvetica-Bold").text("BAIXA — DEVOLUÇÃO DO BEM", { align: "center" });
    doc.moveDown(0.8);

    doc.fontSize(10);
    line("Devolvido em", fmt(acc.returnedAt));
    line("Estado constatado", ESTADO[acc.returnCondition ?? ""] ?? acc.returnCondition ?? "não informado");
    if (acc.returnNote) line("Observações", acc.returnNote);
    if (acc.returnPhotoUrl) line("Registro fotográfico", "arquivado no sistema");

    doc.moveDown(2.2);
    const y2 = doc.y;
    doc.moveTo(cx - 100, y2).lineTo(cx + 100, y2).stroke();
    doc.fontSize(9).fillColor("#000").text("Recebido por (patrimônio)", cx - 100, y2 + 4, { width: 200, align: "center" });
    doc.fontSize(8).fillColor("#666")
      .text("Este termo encerra-se com a devolução acima.", cx - 150, doc.y + 6, { width: 300, align: "center" });
  }

  doc.end();
  return done;
}
