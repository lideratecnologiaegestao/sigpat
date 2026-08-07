"use client";
import { useState } from "react";
import { Field, Select } from "@/components/form";

export type CategoriaOpt = { id: number; name: string; subcategorias: { id: number; name: string }[] };

/**
 * Par categoria → subcategoria. A segunda lista é filtrada pela primeira,
 * então não dá para gravar uma subcategoria que não pertence à categoria escolhida.
 */
export function CategoryPicker({
  categorias, categoryId, subcategoryId,
}: {
  categorias: CategoriaOpt[];
  categoryId?: number | null;
  subcategoryId?: number | null;
}) {
  const [cat, setCat] = useState<string>(categoryId != null ? String(categoryId) : "");
  const atual = categorias.find((c) => String(c.id) === cat);

  return (
    <>
      <Field label="Categoria" htmlFor="categoryId">
        <Select id="categoryId" name="categoryId" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">—</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>

      <Field label="Subcategoria" htmlFor="subcategoryId"
        hint={atual ? undefined : "Escolha a categoria primeiro."}>
        <Select id="subcategoryId" name="subcategoryId"
          defaultValue={subcategoryId != null ? String(subcategoryId) : ""}
          disabled={!atual || atual.subcategorias.length === 0}
          key={cat /* zera a escolha quando a categoria muda */}>
          <option value="">—</option>
          {atual?.subcategorias.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
      </Field>
    </>
  );
}
