import { createClient as createServerClient } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

export const createClient = (_request: NextRequest) => {
  // For now return a basic response; cookie syncing requires
  // @supabase/auth-helpers or the SSR package which isn't installed.
  const supabase = createServerClient(supabaseUrl!, supabaseKey!);
  return { supabase } as unknown as NextResponse;
};
