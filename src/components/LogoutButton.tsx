"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
    const router = useRouter();
    const logout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.refresh();
    };
    return <button onClick={logout} className="text-sm text-indigo-600">Odjavi se</button>;
}
