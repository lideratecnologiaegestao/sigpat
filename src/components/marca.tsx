import { cn } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */
// Marcas são arquivos estáticos em /public com tamanho conhecido; o <img> puro
// evita o processamento do next/image para algo que nunca muda.

/**
 * Marca completa do SIGPAT (símbolo + "SIGPAT" + assinatura).
 * A altura vem por classe; a largura acompanha na proporção 3,18:1.
 */
export function LogoSigpat({ className, alt = "SIGPAT — Sistema Integrado de Gestão Patrimonial" }: {
  className?: string;
  alt?: string;
}) {
  return (
    <img src="/logo-sigpat.png" alt={alt} width={1309} height={412}
      className={cn("marca-em-superficie w-auto object-contain", className)} />
  );
}

/**
 * Só o símbolo, quadrado. Serve onde a marca completa ficaria pequena
 * demais para a assinatura ser lida — barra do celular, avatares, etiquetas.
 */
export function IconeSigpat({ className, alt = "" }: { className?: string; alt?: string }) {
  return (
    <img src="/sigpat-icone.png" alt={alt} width={512} height={512}
      className={cn("marca-em-superficie marca-quadrada object-contain", className)}
      aria-hidden={alt === "" || undefined} />
  );
}

/** Assinatura de quem desenvolve o sistema. */
export function CreditoLidera({ className }: { className?: string }) {
  return (
    <a
      href="https://lidera.app.br"
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex flex-col items-center gap-1.5 rounded-md px-2 py-2 transition-opacity hover:opacity-100",
        "opacity-70 focus-visible:opacity-100",
        className,
      )}
    >
      <span className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Desenvolvido por</span>
      <img
        src="/logo-lidera.svg"
        alt="Lidera Tecnologia e Gestão"
        width={1128}
        height={603}
        className="marca-em-superficie h-7 w-auto object-contain"
      />
    </a>
  );
}
