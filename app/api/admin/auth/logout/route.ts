import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { applyPrivateNoCacheHeaders } from "@/lib/supabase/proxy";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    return toErrorResponse(error, { isPrivate: true });
  }

  const supabase = await createClient();
  await supabase.auth.signOut();

  const response = NextResponse.json({ ok: true }, { status: 200 });
  return applyPrivateNoCacheHeaders(response);
}
