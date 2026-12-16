"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao, autorizarViagem, recusaDeDestino } from "@/lib/guarda";
import { contextoAtivo, localDoContexto } from "@/modules/contexto";
import { tentar } from "@/lib/acao";
import { saveUpload } from "@/lib/uploads";
import { veiculoDaViagem, condutorDoUsuario } from "@/modules/frota";
import { createVehicle, updateVehicle, addFueling, setDriver, softDeleteVehicle, type VehicleInput } from "@/modules/vehicles";
import {
  registrarSaida, registrarRetorno, cancelarViagem, registrarPneu, registrarSeguro,
  registrarPeca, registrarMulta, registrarDocumento,
} from "@/modules/frota";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};
const date = (v: FormDataEntryValue | null) => { const s = String(v ?? ""); return s ? new Date(s) : null; };
const txt = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim() || null;

const MAX_FOTO = 8 * 1024 * 1024;

/**
 * Foto do ato, venha de onde vier — mesma regra do empréstimo de bens:
 *  - `fotoPath`: já enviada pelo celular via QR Code e gravada no disco;
 *  - `fotoData`: capturada pela câmera do computador (data URL);
 *  - `foto`: arquivo escolhido no seletor.
 */
async function guardarFoto(formData: FormData, vehicleId: number, momento: string) {
  const jaEnviada = String(formData.get("fotoPath") ?? "").trim();
  if (jaEnviada) {
    // só aceita caminho dentro da pasta deste veículo — o campo vem do navegador
    if (!new RegExp(`^frota/${vehicleId}/[\\w.-]+$`).test(jaEnviada)) {
      throw new Error("Caminho de foto inválido.");
    }
    return jaEnviada;
  }

  const dataUrl = String(formData.get("fotoData") ?? "");
  if (dataUrl.startsWith("data:image/")) {
    const b64 = dataUrl.split(",")[1] ?? "";
    const bytes = Buffer.from(b64, "base64");
    if (bytes.length > MAX_FOTO) throw new Error("Foto acima de 8 MB. Tente novamente com menos qualidade.");
    const tipo = dataUrl.slice(5, dataUrl.indexOf(";")) || "image/jpeg";
    const arquivo = new File([new Uint8Array(bytes)], `camera.${tipo.split("/")[1] ?? "jpg"}`, { type: tipo });
    return saveUpload(arquivo, `frota/${vehicleId}`, `${momento}-${Date.now()}`);
  }

  const f = formData.get("foto");
  if (!(f instanceof File) || f.size === 0) return null;
  if (f.size > MAX_FOTO) throw new Error("Foto acima de 8 MB. Envie uma imagem menor.");
  // o nome carrega o momento e o instante: o veículo sai e volta muitas vezes
  return saveUpload(f, `frota/${vehicleId}`, `${momento}-${Date.now()}`);
}

// -------------------------------------------------------------- cadastro

function parse(formData: FormData): VehicleInput {
  return {
    plate: String(formData.get("plate") ?? "").trim(),
    assetTag: txt(formData, "assetTag"),
    renavam: txt(formData, "renavam"),
    chassi: txt(formData, "chassi"),
    brand: txt(formData, "brand"),
    model: txt(formData, "model"),
    yearManufacture: num(formData.get("yearManufacture")),
    yearModel: num(formData.get("yearModel")),
    color: txt(formData, "color"),
    fuel: String(formData.get("fuel") ?? "flex"),
    category: String(formData.get("category") ?? "car"),
    odometer: num(formData.get("odometer")),
    crlvExpiry: date(formData.get("crlvExpiry")),
    insuranceExpiry: date(formData.get("insuranceExpiry")),
    notes: txt(formData, "notes"),
    categoryId: num(formData.get("categoryId")),
    subcategoryId: num(formData.get("subcategoryId")),
    situacao: String(formData.get("situacao") ?? "disponivel"),
    loanable: formData.get("loanable") != null,
    cnhCategoriaExigida: txt(formData, "cnhCategoriaExigida"),
    capacidadeTanque: num(formData.get("capacidadeTanque")),
    consumoReferencia: num(formData.get("consumoReferencia")),
    // contábil — só chega quando o módulo está ligado
    ...(formData.has("origem") ? {
      contaContabilId: num(formData.get("contaContabilId")),
      origem: String(formData.get("origem") ?? "compra"),
      purchaseDate: date(formData.get("purchaseDate")),
      purchaseCost: num(formData.get("purchaseCost")),
      valorJusto: num(formData.get("valorJusto")),
      vidaUtilMeses: num(formData.get("vidaUtilMeses")),
      valorResidual: num(formData.get("valorResidual")),
      inicioDepreciacao: date(formData.get("inicioDepreciacao")),
    } : {}),
  };
}

export async function createVehicleAction(formData: FormData) {
  const bruto = parse(formData);
  const sessao = await requireUser();
  // o veículo passa a pertencer à unidade em que a pessoa está
  const data = { ...bruto, locationId: localDoContexto(bruto.locationId, await contextoAtivo(sessao)) };
  const { s } = await autorizarCriacao("vehicle:create", {
    locationId: data.locationId, categoryId: data.categoryId,
  });
  if (!data.plate) redirect("/frota/novo?erro=" + encodeURIComponent("Informe a placa."));
  const ctx = await auditContextFrom(s);
  let id: number | null = null;
  const erro = await tentar(async () => { id = await createVehicle(ctx, data); });
  if (erro || id == null) redirect("/frota/novo?erro=" + encodeURIComponent(erro ?? "Não foi possível cadastrar."));
  revalidatePath("/frota");
  redirect(`/frota/${id}`);
}

export async function updateVehicleAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s, escopo } = await autorizar("vehicle:update", { tipo: "vehicle", id });
  const data = parse(formData);
  if (!data.plate) redirect(`/frota/${id}/editar?erro=` + encodeURIComponent("Informe a placa."));
  // a categoria também recorta a área: a de destino precisa ser sua (SEC-43)
  const recusa = recusaDeDestino(escopo, { categoryId: data.categoryId });
  if (recusa) redirect(`/frota/${id}/editar?erro=${encodeURIComponent(recusa)}`);
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => updateVehicle(ctx, id, data));
  if (erro) redirect(`/frota/${id}/editar?erro=${encodeURIComponent(erro)}`);
  revalidatePath(`/frota/${id}`); revalidatePath("/frota");
  redirect(`/frota/${id}?ok=${encodeURIComponent("Alterações salvas.")}`);
}

export async function deactivateVehicleAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("vehicle:delete", { tipo: "vehicle", id });
  const ctx = await auditContextFrom(s);
  await softDeleteVehicle(ctx, id);
  revalidatePath("/frota");
  redirect("/frota?ok=" + encodeURIComponent("Veículo desativado."));
}

// ------------------------------------------------------------ saída e volta

export async function registrarSaidaAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) redirect("/frota/saida?erro=" + encodeURIComponent("Escolha o veículo."));
  const { s, propria } = await autorizarViagem("checkout", { tipo: "vehicle", id: vehicleId });

  // Quem só tem `trip:own` (o Condutor) sai sempre como ele mesmo: o campo do
  // formulário é ignorado, senão abriria viagem no nome de outro.
  const eu = propria ? await condutorDoUsuario(s.orgId, s.userId) : null;
  const alvo = eu ? `${eu.tipo}:${eu.id}` : String(formData.get("condutor") ?? "");
  const m = alvo.match(/^(person|user):(\d+)$/);
  if (!m) redirect(`/frota/saida?veiculo=${vehicleId}&erro=` + encodeURIComponent("Escolha o condutor."));

  const odometro = num(formData.get("odometroSaida"));
  if (odometro == null) redirect(`/frota/saida?veiculo=${vehicleId}&erro=` + encodeURIComponent("Informe o hodômetro da saída."));

  let foto: string | null = null;
  try { foto = await guardarFoto(formData, vehicleId, "saida"); }
  catch (e) { redirect(`/frota/saida?veiculo=${vehicleId}&erro=${encodeURIComponent((e as Error).message)}`); }

  const ctx = await auditContextFrom(s);
  let tripId: number | null = null;
  const erro = await tentar(async () => {
    tripId = await registrarSaida(ctx, {
      vehicleId,
      condutorTipo: m![1] as "person" | "user",
      condutorId: Number(m![2]),
      odometroSaida: odometro!,
      origem: txt(formData, "origem"),
      destino: txt(formData, "destino"),
      motivo: txt(formData, "motivo"),
      locationId: num(formData.get("locationId")),
      nivelTanqueSaida: txt(formData, "nivelTanqueSaida"),
      observacaoSaida: txt(formData, "observacaoSaida"),
      fotoSaidaUrl: foto,
      previsaoRetorno: date(formData.get("previsaoRetorno")),
      passageiros: num(formData.get("passageiros")),
    });
  });
  if (erro) redirect(`/frota/saida?veiculo=${vehicleId}&erro=${encodeURIComponent(erro)}`);

  for (const p of ["/frota", `/frota/${vehicleId}`, "/frota/saida", "/frota/retorno", "/dashboard"]) revalidatePath(p);
  redirect(`/frota/${vehicleId}?ok=${encodeURIComponent(`Saída registrada (viagem #${tripId}).`)}`);
}

export async function registrarRetornoAction(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  if (!tripId) redirect("/frota/retorno?erro=" + encodeURIComponent("Viagem não informada."));
  // a área é a do veículo DA VIAGEM, lido do banco — não o do formulário
  const { s } = await autorizarViagem("checkin", { tipo: "trip", id: tripId });
  const vehicleId = await veiculoDaViagem(s.orgId, tripId);

  const odometro = num(formData.get("odometroRetorno"));
  if (odometro == null) redirect(`/frota/retorno?viagem=${tripId}&erro=` + encodeURIComponent("Informe o hodômetro do retorno."));

  let foto: string | null = null;
  try { foto = await guardarFoto(formData, vehicleId, "retorno"); }
  catch (e) { redirect(`/frota/retorno?viagem=${tripId}&erro=${encodeURIComponent((e as Error).message)}`); }

  const ctx = await auditContextFrom(s);
  let res: { percorrido: number; manutencaoId: number | null } | null = null;
  const erro = await tentar(async () => {
    res = await registrarRetorno(ctx, {
      tripId,
      odometroRetorno: odometro!,
      destinoReal: txt(formData, "destinoReal"),
      nivelTanqueRetorno: txt(formData, "nivelTanqueRetorno"),
      observacaoRetorno: txt(formData, "observacaoRetorno"),
      fotoRetornoUrl: foto,
      avarias: txt(formData, "avarias"),
      avaliacaoNota: num(formData.get("avaliacaoNota")),
      avaliacaoObservacao: txt(formData, "avaliacaoObservacao"),
      abrirManutencao: formData.get("abrirManutencao") != null,
    });
  });
  if (erro) redirect(`/frota/retorno?viagem=${tripId}&erro=${encodeURIComponent(erro)}`);

  const r = res as unknown as { percorrido: number; manutencaoId: number | null };
  const msg = `Retorno registrado — ${r.percorrido.toLocaleString("pt-BR")} km percorrido(s).`
    + (r.manutencaoId ? ` Ordem de manutenção #${r.manutencaoId} aberta pela avaria.` : "");
  for (const p of ["/frota", `/frota/${vehicleId}`, "/frota/saida", "/frota/retorno", "/manutencao", "/dashboard"]) revalidatePath(p);
  redirect(`/frota/${vehicleId}?ok=${encodeURIComponent(msg)}`);
}

export async function cancelarViagemAction(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  if (!tripId) return;
  // cancelar devolve o hodômetro: é de quem fecha as viagens de todos, não do condutor
  const { s } = await autorizar("trip:checkin", { tipo: "trip", id: tripId });
  const vehicleId = await veiculoDaViagem(s.orgId, tripId);
  const motivo = txt(formData, "motivo") ?? "Cancelada sem motivo informado.";
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => cancelarViagem(ctx, tripId, motivo));
  if (erro) redirect(`/frota/${vehicleId}?erro=${encodeURIComponent(erro)}`);
  for (const p of ["/frota", `/frota/${vehicleId}`, "/frota/retorno"]) revalidatePath(p);
  redirect(`/frota/${vehicleId}?ok=${encodeURIComponent("Viagem cancelada; o hodômetro voltou ao valor da saída.")}`);
}

// ------------------------------------------------- abastecimento e condutor

export async function addFuelingAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizarViagem("update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => addFueling(ctx, {
    vehicleId, odometer: num(formData.get("odometer")),
    liters: num(formData.get("liters")), pricePerLiter: num(formData.get("pricePerLiter")),
    station: txt(formData, "station"),
  }));
  revalidatePath(`/frota/${vehicleId}`);
  redirect(erro
    ? `/frota/${vehicleId}?erro=${encodeURIComponent(erro)}`
    : `/frota/${vehicleId}?ok=${encodeURIComponent("Abastecimento registrado.")}`);
}

export async function setDriverAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizar("vehicle:update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  await setDriver(ctx, vehicleId, num(formData.get("driverId")));
  revalidatePath(`/frota/${vehicleId}`); revalidatePath("/frota");
}

// ------------------------------------------- pneus, seguros, peças, multas

const voltarPara = (vehicleId: number, aba: string, erro: string | null, ok: string) =>
  redirect(`/frota/${vehicleId}?aba=${aba}&${erro ? `erro=${encodeURIComponent(erro)}` : `ok=${encodeURIComponent(ok)}`}`);

export async function registrarPneuAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizar("vehicle:update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => registrarPneu(ctx, {
    vehicleId,
    posicao: String(formData.get("posicao") ?? ""),
    marca: txt(formData, "marca"), medida: txt(formData, "medida"), serie: txt(formData, "serie"),
    odometroInstalacao: num(formData.get("odometroInstalacao")),
    kmVidaUtil: num(formData.get("kmVidaUtil")),
    custo: num(formData.get("custo")), sulcoMm: num(formData.get("sulcoMm")),
    notas: txt(formData, "notas"),
  }));
  revalidatePath(`/frota/${vehicleId}`);
  voltarPara(vehicleId, "pneus", erro, "Pneu registrado.");
}

export async function registrarSeguroAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizar("vehicle:update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => registrarSeguro(ctx, {
    vehicleId,
    seguradora: String(formData.get("seguradora") ?? ""),
    apolice: txt(formData, "apolice"), corretor: txt(formData, "corretor"),
    supplierId: num(formData.get("supplierId")),
    inicioVigencia: date(formData.get("inicioVigencia")),
    fimVigencia: date(formData.get("fimVigencia")),
    premio: num(formData.get("premio")), franquia: num(formData.get("franquia")),
    coberturas: txt(formData, "coberturas"),
    telefoneAssistencia: txt(formData, "telefoneAssistencia"),
    notas: txt(formData, "notas"),
  }));
  revalidatePath(`/frota/${vehicleId}`);
  voltarPara(vehicleId, "seguros", erro, "Apólice registrada.");
}

export async function registrarPecaAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizar("vehicle:update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => registrarPeca(ctx, {
    vehicleId,
    tipo: String(formData.get("tipo") ?? "peca"),
    descricao: String(formData.get("descricao") ?? ""),
    marca: txt(formData, "marca"), codigoPeca: txt(formData, "codigoPeca"),
    quantidade: num(formData.get("quantidade")), unidade: txt(formData, "unidade"),
    custoUnitario: num(formData.get("custoUnitario")),
    odometro: num(formData.get("odometro")),
    supplierId: num(formData.get("supplierId")),
    proximaKm: num(formData.get("proximaKm")),
    proximaEm: date(formData.get("proximaEm")),
    garantiaMeses: num(formData.get("garantiaMeses")),
    notas: txt(formData, "notas"),
  }));
  revalidatePath(`/frota/${vehicleId}`);
  voltarPara(vehicleId, "pecas", erro, "Troca registrada.");
}

export async function registrarMultaAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizar("fine:update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  let res: { condutorIdentificado: boolean } | null = null;
  const erro = await tentar(async () => {
    res = await registrarMulta(ctx, {
      vehicleId,
      descricao: String(formData.get("descricao") ?? ""),
      autoInfracao: txt(formData, "autoInfracao"),
      ocorridaEm: date(formData.get("ocorridaEm")),
      local: txt(formData, "local"),
      valor: num(formData.get("valor")), pontos: num(formData.get("pontos")),
      vencimento: date(formData.get("vencimento")),
      notas: txt(formData, "notas"),
    });
  });
  revalidatePath(`/frota/${vehicleId}`);
  const r = res as unknown as { condutorIdentificado: boolean } | null;
  voltarPara(vehicleId, "multas", erro,
    r?.condutorIdentificado
      ? "Multa registrada e condutor identificado pela viagem do período."
      : "Multa registrada. Nenhuma viagem cobre a data — indique o condutor manualmente.");
}

export async function registrarDocumentoAction(formData: FormData) {
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const { s } = await autorizar("vehicle:update", { tipo: "vehicle", id: vehicleId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => registrarDocumento(ctx, {
    vehicleId,
    tipo: String(formData.get("tipo") ?? ""),
    numero: txt(formData, "numero"),
    emitidoEm: date(formData.get("emitidoEm")),
    validoAte: date(formData.get("validoAte")),
    valor: num(formData.get("valor")),
    notas: txt(formData, "notas"),
  }));
  revalidatePath(`/frota/${vehicleId}`);
  voltarPara(vehicleId, "documentos", erro, "Documento registrado.");
}
