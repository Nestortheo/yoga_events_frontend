"use client";

import { Event } from "@/app/types/types";
import { useState } from "react";
import { useRouter } from "next/navigation";

type EventFormProps = {
    event: Event;
};

export default function EventForm({ event }: EventFormProps) {

    const [form, setForm] = useState({
        name: event.name,
        date: event.date.slice(0, 10),
        time: event.time.slice(0, 5),
        location: event.location,
        image_url: event.image_url ?? ""
    });

    const router = useRouter();

    function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const token = localStorage.getItem("token");
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/events/${event.id}`,
                {
                    method: "PATCH",
                   headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(form)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                console.error("Failed to update event:", result);
                return;
            }

            console.log("Event updated:", result);
            router.push("/events");

        } catch (error) {
            console.error("Failed to update event:", error);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="mx-auto mt-12 max-w-lg space-y-6 rounded-3xl bg-[#f8f4ea] p-8 shadow-[0_8px_30px_rgba(90,70,35,0.10)]">

            <div className="space-y-2">
                <label className="block text-sm font-medium text-[#56655e]">
                    Event name
                </label>

                <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="
                        w-full rounded-xl
                        border border-[#d8d0c0]
                        bg-white/60
                        px-4 py-3
                        text-[#2e2e2e]
                        outline-none
                        transition
                        focus:border-[#56655e]
                        focus:ring-2 focus:ring-[#56655e]/20
                    "
                />
            </div>

            <div className="grid grid-cols-2 gap-4">

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#56655e]">
                        Date
                    </label>

                    <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        className="
                            w-full rounded-xl
                            border border-[#d8d0c0]
                            bg-white/60
                            px-4 py-3
                            text-[#2e2e2e]
                            outline-none
                            transition
                            focus:border-[#56655e]
                            focus:ring-2 focus:ring-[#56655e]/20
                        "
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#56655e]">
                        Time
                    </label>

                    <input
                        type="time"
                        name="time"
                        value={form.time}
                        onChange={handleChange}
                        className="
                            w-full rounded-xl
                            border border-[#d8d0c0]
                            bg-white/60
                            px-4 py-3
                            text-[#2e2e2e]
                            outline-none
                            transition
                            focus:border-[#56655e]
                            focus:ring-2 focus:ring-[#56655e]/20
                        "
                    />
                </div>

            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-[#56655e]">
                    Location
                </label>

                <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className="
                        w-full rounded-xl
                        border border-[#d8d0c0]
                        bg-white/60
                        px-4 py-3
                        text-[#2e2e2e]
                        outline-none
                        transition
                        focus:border-[#56655e]
                        focus:ring-2 focus:ring-[#56655e]/20
                    "
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-[#56655e]">
                    Image URL
                </label>

                <input
                    name="image_url"
                    value={form.image_url}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="
                        w-full rounded-xl
                        border border-[#d8d0c0]
                        bg-white/60
                        px-4 py-3
                        text-[#2e2e2e]
                        outline-none
                        transition
                        placeholder:text-[#aaa294]
                        focus:border-[#56655e]
                        focus:ring-2 focus:ring-[#56655e]/20
                    "
                />
            </div>

            <button
                type="submit"
                className="
                    w-full rounded-full
                    bg-[#56655e]
                    px-6 py-3
                    text-sm font-medium text-white
                    transition
                    hover:bg-[#46554e]
                    hover:shadow-md
                    cursor-pointer
                "
            >
                Save changes
            </button>

        </form>
    );

}