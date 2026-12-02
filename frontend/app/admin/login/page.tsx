"use client"
import { useState, useEffect} from "react"
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/providers";

export default function AdminLoginPage(){
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const { login } = useAuth();
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form);

        const username = formData.get("username") as string;
        const password = formData.get("password") as string;

        console.log({
            username,
            password
        });

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/admin/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            }
        )
        const result = await response.json();
        //localStorage.setItem("token", result.token);
        //Using loging from providers.ts
        login(result.token)

        setUsername("");
        setPassword("");

        router.push("/createEvent");
    }


    return(
        <main className="mx-auto max-w-md pt-50">
            <div className="rounded-3xl bg-[#f8f4ea] p-10 shadow-[0_8px_30px_rgba(90,70,35,0.10)]">
                
                <h1 className="mb-3 text-center text-4xl font-serif text-[#2e2e2e]">
                    Admin Login
                </h1>

                <p className="mb-8 text-center text-sm text-[#777]">
                    Sign in to manage your events
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-5">
                        <input
                            id="username"
                            name="username"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                            className="
                                rounded-xl
                                border
                                border-[#d8d0c0]
                                bg-white/70
                                px-4
                                py-3
                                outline-none
                                transition
                                focus:border-[#56655e]
                                focus:ring-2
                                focus:ring-[#56655e]/20
                            "
                        />

                        <input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            className="
                                rounded-xl
                                border
                                border-[#d8d0c0]
                                bg-white/70
                                px-4
                                py-3
                                outline-none
                                transition
                                focus:border-[#56655e]
                                focus:ring-2
                                focus:ring-[#56655e]/20
                            "
                        />
 

                        <button
                            type="submit"
                            className="
                                mt-2
                                rounded-full
                                bg-[#56655e]
                                px-6
                                py-3
                                font-medium
                                text-white
                                transition
                                hover:bg-[#46554e]
                                cursor-pointer
                            "
                        >
                            Login
                        </button>

                    </div>
                </form>

            </div>
        </main>
    )
}