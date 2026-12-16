"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { destroySession } from "@/lib/session";

/** Sair encerra a sessão no servidor: o cookie copiado antes deixa de valer. */
export async function logoutAction() {
  const h = await headers();
  await destroySession({
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    userAgent: h.get("user-agent"),
  });
  redirect("/login");
}
