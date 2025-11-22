"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "@/src/components/SessionContextProvider";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const Navbar = () => {
  const { session, supabase, loading } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Signed out successfully!");
      router.push("/login"); // Redirect to login page after sign out
    } catch (error) {
      console.error("Error signing out:", error.message);
      toast.error("Failed to sign out.");
    }
  };

  if (loading) {
    return null; // Don't render navbar while session is loading
  }

  return (
    <nav className="bg-white dark:bg-[var(--color-black-900)] shadow-md py-4 px-6 mb-8">
      <div className="container mx-auto flex justify-between items-center">
        <Link
          href="/"
          className="text-2xl font-bold text-zinc-700 dark:text-[var(--color-black-200)]"
        >
          Job Dashboard
        </Link>
        <div className="flex items-center space-x-4">
          {session ? (
            <>
              <span className="text-zinc-700 dark:text-[var(--color-black-200)] text-sm hidden sm:block">
                Hello, {session.user.email}
              </span>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 rounded-md bg-red-900 text-white hover:bg-red-900/90 transition-colors text-sm font-medium cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-md bg-[#8E8071] text-white hover:bg-[#7A6F63] transition-colors text-sm font-medium cursor-pointer"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;