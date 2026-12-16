import Link from "next/link";
import { exigirPlataforma } from "@/lib/guarda";
import { getBranding } from "@/modules/branding";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { salvarIdentidadeAction } from "./actions";
import { ChevronLeft, Image as ImageIcon, Save } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function IdentidadePage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  await exigirPlataforma();
  const b = await getBranding();

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="text-xl font-bold">Identidade visual</h1>
        <p className="text-sm text-muted-foreground">
          Define o que aparece na tela de entrada: o nome da entidade, o brasão/logo e a imagem de fundo.
        </p>
      </div>

      <Card className="max-w-2xl p-5">
        <form action={salvarIdentidadeAction} className="flex flex-col gap-5">
          <Field label="Nome da entidade" htmlFor="entidade" hint="Aparece sobre a imagem e ao lado do logo.">
            <Input id="entidade" name="entidade" defaultValue={b.entidade ?? ""} placeholder="Ex.: Paróquia São José" />
          </Field>

          <Field label="Frase de apoio" htmlFor="chamada" hint="Uma linha curta sob o nome.">
            <Input id="chamada" name="chamada" defaultValue={b.chamada ?? ""} placeholder="Ex.: Controle de bens e patrimônio" />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Logo / brasão</span>
              <div className="grid h-28 place-items-center rounded-md border bg-muted/30 p-2">
                {b.logo
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src="/api/branding/logo" alt="Logo atual" className="max-h-24 w-auto object-contain" />
                  : <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground"><ImageIcon size={20} /> sem logo</span>}
              </div>
              <input type="file" name="logo" accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm" />
              {b.logo && (
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" name="removerLogo" className="h-3.5 w-3.5" /> remover o logo atual
                </label>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Imagem da tela de entrada</span>
              <div className="grid h-28 place-items-center overflow-hidden rounded-md border bg-muted/30">
                {b.imagemLogin
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src="/api/branding/imagem" alt="Imagem atual" className="h-full w-full object-cover" />
                  : <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground"><ImageIcon size={20} /> sem imagem</span>}
              </div>
              <input type="file" name="imagemLogin" accept="image/png,image/jpeg,image/webp"
                className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm" />
              {b.imagemLogin && (
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" name="removerImagem" className="h-3.5 w-3.5" /> remover a imagem atual
                </label>
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            A imagem ocupa dois terços da tela de entrada no computador; no celular ela não aparece,
            para dar espaço ao formulário. Use uma foto na horizontal, até 4 MB.
          </p>

          <div><Button type="submit"><Save size={16} /> Salvar identidade</Button></div>
        </form>
      </Card>
    </div>
  );
}
