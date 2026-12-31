"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AdminLogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      loading={isLoggingOut}
      leadingIcon={<LogOut className="h-4.5 w-4.5" />}
      onClick={handleLogout}
    >
      {isLoggingOut ? "Signing Out..." : "Log Out"}
    </Button>
  );
}
