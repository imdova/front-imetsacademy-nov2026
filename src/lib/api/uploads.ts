import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";

export type MaterialKind = "video" | "pdf" | "ppt" | "xls";

export type PresignResult = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  kind: MaterialKind;
};

/** Ask the backend for a presigned S3 PUT URL to upload a course material. */
export async function presignMaterial(
  filename: string,
  contentType: string,
): Promise<PresignResult> {
  const res = await apiFetch("/uploads/presign", {
    method: "POST",
    body: { filename, contentType },
    auth: true,
  });
  return unwrap<PresignResult>(res);
}
