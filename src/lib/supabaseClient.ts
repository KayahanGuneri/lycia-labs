// src/lib/supabaseClient.ts
"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/supabaseBrowserClient";

export const supabase: SupabaseClient = getSupabaseBrowserClient();
