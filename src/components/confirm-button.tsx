"use client";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./button";

/**
 * Submit que pede confirmação antes de enviar.
 * Usado em ações destrutivas (desativar) — um toque acidental na coluna de ações
 * fazia o registro sumir da lista sem qualquer aviso.
 */
export function ConfirmButton({
  message, children, ...props
}: ButtonProps & { message: string; children: ReactNode }) {
  return (
    <Button
      {...props}
      type="submit"
      onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}
    >
      {children}
    </Button>
  );
}
