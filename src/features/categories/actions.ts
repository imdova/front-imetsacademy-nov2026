"use server";

import { updateTag } from "next/cache";
import { serverEnv } from "@/lib/env.server";
import * as api from "@/lib/api/categories";
import {
  deleteCategory as mockDeleteCategory,
  duplicateCategory as mockDuplicateCategory,
} from "@/features/categories/data";

export type CreateCategoryInput = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  active: boolean;
  parent?: string; // parent category name or slug (subcategory)
};

export type CategoryActionResult = { ok: boolean; message: string };

function errorMessage(e: unknown, fallback: string): string {
  if (e && typeof e === "object" && "message" in e) {
    const m = (e as { message?: unknown }).message;
    if (typeof m === "string") return m;
    if (Array.isArray(m)) return m.join(", ");
  }
  return fallback;
}

/**
 * Creates a category or subcategory in the backend (admin-only).
 * `parent` is passed as a slug; the caller resolves names → slugs.
 */
export async function createCategoryAction(input: CreateCategoryInput): Promise<CategoryActionResult> {
  if (!input.name.trim() || !input.slug.trim()) {
    return { ok: false, message: "Name and slug are required." };
  }
  if (serverEnv.DATA_SOURCE !== "api") {
    return { ok: true, message: "UI preview — set DATA_SOURCE=api (and sign in as admin) to save." };
  }
  try {
    await api.create({
      name: input.name.trim(),
      slug: input.slug.trim(),
      description: input.description.trim(),
      icon: input.icon,
      color: input.color,
      order: input.order,
      active: input.active,
      parent: input.parent?.trim() || undefined,
    });
    updateTag("categories");
    return { ok: true, message: input.parent ? "Subcategory created." : "Category created." };
  } catch (e) {
    return { ok: false, message: errorMessage(e, "Could not save the category.") };
  }
}

export type UpdateCategoryInput = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  active: boolean;
};

/**
 * Updates an existing category (admin-only). `parent` is intentionally not sent,
 * so a category's place in the hierarchy is preserved by the partial update.
 */
export async function updateCategoryAction(input: UpdateCategoryInput): Promise<CategoryActionResult> {
  if (!input.id) return { ok: false, message: "Missing category id." };
  if (!input.name.trim() || !input.slug.trim()) {
    return { ok: false, message: "Name and slug are required." };
  }
  if (serverEnv.DATA_SOURCE !== "api") {
    return { ok: true, message: "UI preview — set DATA_SOURCE=api (and sign in as admin) to save." };
  }
  try {
    await api.update(input.id, {
      name: input.name.trim(),
      slug: input.slug.trim(),
      description: input.description.trim(),
      icon: input.icon,
      color: input.color,
      order: input.order,
      active: input.active,
    });
    updateTag("categories");
    return { ok: true, message: "Category updated." };
  } catch (e) {
    return { ok: false, message: errorMessage(e, "Could not save the category.") };
  }
}

/** Deletes a category (admin). */
export async function deleteCategoryAction(id: string): Promise<CategoryActionResult> {
  if (!id) return { ok: false, message: "Missing category id." };
  try {
    if (serverEnv.DATA_SOURCE === "api") {
      await api.remove(id);
      updateTag("categories");
    } else {
      await mockDeleteCategory(id);
    }
    return { ok: true, message: "Category deleted." };
  } catch (e) {
    return { ok: false, message: errorMessage(e, "Could not delete the category.") };
  }
}

export type DuplicateCategoryResult =
  | { ok: true; message: string; id: string; name: string; slug: string }
  | { ok: false; message: string };

/** Creates an inactive copy of a category (admin). */
export async function duplicateCategoryAction(id: string): Promise<DuplicateCategoryResult> {
  if (!id) return { ok: false, message: "Missing category id." };
  try {
    if (serverEnv.DATA_SOURCE === "api") {
      const all = await api.listAll();
      const source = all.find((c) => c.id === id);
      if (!source) return { ok: false, message: "Category not found." };
      const created = await api.create({
        name: `${source.name} (Copy)`,
        slug: `${source.slug}-copy`,
        description: source.description,
        icon: source.icon,
        color: source.color,
        order: (source.order ?? 0) + 1,
        active: false,
      });
      updateTag("categories");
      return { ok: true, message: "Category duplicated.", id: created.id, name: created.name, slug: created.slug };
    }
    const copy = await mockDuplicateCategory(id);
    return { ok: true, message: "Category duplicated.", id: copy.id, name: copy.name, slug: copy.slug };
  } catch (e) {
    return { ok: false, message: errorMessage(e, "Could not duplicate the category.") };
  }
}
