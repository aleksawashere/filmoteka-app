"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SyntheticEvent, useState } from "react";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [pwd, setPwd] = useState("");
    const [err, setErr] = useState("");

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setErr("");
        const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
        const body = mode === "login" ? { email, password: pwd } : { name, email, password: pwd };

        const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            const data = await res.json();
            setErr(data.error);
            return;
        }
        router.push("/filmovi");
        router.refresh();
    };

    return (
        <main className="mx-auto max-w-sm p-6">
            <h1 className="mb-4 text-2xl font-bold">{mode === "login" ? "Prijava" : "Registracija"}</h1>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                {mode === "register" && (
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ime" className="rounded border px-2 py-1" />
                )}
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded border px-2 py-1" />
                <input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="Lozinka" className="rounded border px-2 py-1" />
                {err && <p className="text-sm text-red-600">{err}</p>}
                <button type="submit" className="rounded bg-indigo-600 px-3 py-1 text-white">
                    {mode === "login" ? "Prijavi se" : "Napravi nalog"}
                </button>
            </form>
            <p className="mt-4 text-sm">
                {mode === "login" ? (
                    <Link href="/register" className="text-indigo-600">Nemate nalog? Registracija</Link>
                ) : (
                    <Link href="/login" className="text-indigo-600">Već imate nalog? Prijava</Link>
                )}
            </p>
        </main>
    );
}
