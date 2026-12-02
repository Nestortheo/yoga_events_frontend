"use client"
import { EventInterestFormProps, CreateEventInterest, Message } from "@/app/types/types";
import { useEffect, useState } from "react";

const EMPTY_FORM:CreateEventInterest = {
    name:"",
    email:"",
    phone:"",
    message:""
}

export default function EventInterestForm({
    event,
    onClose
}:EventInterestFormProps){

    //Lock screen when form pops
    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    const [form, setForm] = useState(EMPTY_FORM)
    const [message, setMessage] = useState<Message | null>(null)
    const [submitting, setSubmitting] = useState(false)

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>){
        const {name, value} = e.target
        setForm((prev) => ({
            ...prev,
            [name] : value
        }))
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault();
        
        const data = {
            event_id : event.id,
            ...form
        }
        
        setSubmitting(true);
        setMessage(null);
        try{
            
            const response = await fetch("http://localhost:3002/api/event-interests", {
                method:"POST",
                headers: {
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify(data)
            })
            if(!response.ok){
                const data = await response.json();
                setMessage({
                    type:"error",
                    text: data.errors.join(", ")
                })
                return;
            }

            const result = await response.json()
            setMessage({
                type:"success",
                text: "Form was submitted!"
            })
            setForm(EMPTY_FORM)

        } catch(error){
            console.error("Failed to submit",error)

        }finally{
            setSubmitting(false)
        }
    }

    return (
        <div 
            className="
                fixed
                inset-0 z-50
                bg-black/40
                backdrop-blur-sm
            "
            onClick={onClose}
        >
            {/* Responsible for form positioning in the center of the screen */}
            <div className="flex min-h-full items-center justify-center p-6">

                {/* Card Layout for the form */}
                <div 
                    className="
                        w-full
                        max-w-lg
                        rounded-3xl
                        bg-[#f8f4ea]
                        p-8 shadow-2xl
                        "
                        onClick={(e) => e.stopPropagation()}
                    >

                    <h2 className="font-serif text-3xl text-[#2e2e2e]">
                        Interested in {event.name}?
                    </h2>

                    <p className="mt-2 text-sm text-[#666]">
                        Leave your details and we’ll get in touch with you.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">

                        {/* Name */}
                        <div className="flex flex-col gap-2">
                            <label>Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                className="rounded-xl border border-[#d8d0c4] bg-white/60 p-3 outline-none"
                                placeholder="Your name"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-2">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                className="rounded-xl border border-[#d8d0c4] bg-white/60 p-3 outline-none"
                                placeholder="your@email.com"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Phone */}
                        <div className="flex flex-col gap-2">
                            <label>
                                Phone <span className="text-sm text-gray-500">(optional)</span>
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                className="rounded-xl border border-[#d8d0c4] bg-white/60 p-3 outline-none"
                                placeholder="Your phone number"
                                onChange={handleChange}
                            />
                        </div>

                        {/* Message */}
                        <div className="flex flex-col gap-2">
                            <label>
                                Message <span className="text-sm text-gray-500">(optional)</span>
                            </label>
                            <textarea
                                name="message"
                                value={form.message}
                                rows={4}
                                className="resize-none rounded-xl border border-[#d8d0c4] bg-white/60 p-3 outline-none"
                                placeholder="Anything you'd like to ask?"
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            className="mt-2 rounded-full bg-[#56655e] px-6 py-3 font-medium text-white cursor-pointer"
                        >
                            {submitting ? "Sending interest..." : "Send Interest"}
                        </button>
                    </form>

                    {/* Close */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="mt-4 w-full text-sm text-[#666] hover:text-[#2e2e2e] cursor-pointer"
                    >
                        Cancel
                    </button>

                    {message && (
                        <p className={
                            message.type === "success" ? "text-green-600" : "text-red-600"
                        }>
                            {message.text}
                        </p>
                    )}

                </div>
            </div>
        </div>
        );
}