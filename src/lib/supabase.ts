import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

function resolveSupabaseUrl(rawUrl: string): string {
  if (typeof window === "undefined") {
    return rawUrl;
  }

  const currentHost = window.location.hostname;
  if (!currentHost) {
    return rawUrl;
  }

  try {
    const url = new URL(rawUrl);
    const isLocalHost =
      url.hostname === "127.0.0.1" || url.hostname === "localhost";
    const isRemoteBrowser =
      currentHost !== "127.0.0.1" && currentHost !== "localhost";

    if (isLocalHost && isRemoteBrowser) {
      url.hostname = currentHost;
      return url.toString().replace(/\/$/, "");
    }
  } catch {
    return rawUrl;
  }

  return rawUrl;
}

export const supabaseUrl = resolveSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL as string
);
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
