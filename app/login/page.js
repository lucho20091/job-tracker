"use client";

import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { supabase } from "@/src/integrations/supabase/client";
import { useSession } from "@/src/components/SessionContextProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { session, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!loading && session) {
      router.push("/");
    }
  }, [session, loading, router]);

  if (loading || session) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-[var(--color-black-950)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 p-8 bg-white dark:bg-[var(--color-black-900)] shadow-md rounded-lg">
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-black dark:text-[var(--color-black-200)]">
          Sign in to your account
        </h2>
        <Auth
          supabaseClient={supabase}
          providers={["google"]}
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: "hsl(210 70% 50%)", // Blue-600
                  brandAccent: "hsl(210 70% 40%)", // Blue-700
                },
              },
            }}
          }
          theme="light"
          magicLink={true}
          redirectTo={
            process.env.NEXT_PUBLIC_VERCEL_URL || "http://localhost:32100/"
          }
        />
      </div>
    </div>
  );
}