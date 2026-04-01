import { createClient as createServerClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

export const createClient = (_cookieStore: Awaited<ReturnType<typeof cookies>>) => {
  // return a standard server-side supabase client
  return createServerClient(supabaseUrl!, supabaseKey!);
};
