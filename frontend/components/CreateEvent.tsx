"use client"
import { CreateEventData, Message } from "@/app/types/types"
import { subscribe } from "diagnostics_channel"
import { useState, useEffect} from "react"


const EMPTY_FORM:CreateEventData= {
    name:"",
    date:"",
    time:"",
    location:"",
    image_url:""
}

export default function CreateEvent(){
    const [form, setForm] = useState(EMPTY_FORM)

    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<Message>(null);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>){
        const {name,value} = e.target
        console.log(`name ${name} and value ${value}`)
        setForm((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    useEffect(() => {
        console.log("form ->",form)
    },[form])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault();
        
        setSubmitting(true);
        setMessage(null);

        const token = localStorage.getItem("token");
        try{
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`, {
                method:"POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(form)
            })
            
            if(!response.ok){
                const data = await response.json();
                console.log(data);
                setMessage({
                    type:"error",
                    text: data.errors.join(", ")
                })

                return;
            }

            //Receiving response from backend
            const newEvent = await response.json();
            console.log("Created a new Event ->", newEvent)
            setMessage({
                type:"success",
                text:"Event created successfully!"
            })
            setForm(EMPTY_FORM)

        } catch(err){
            console.error(err)
        }
        finally{
            setSubmitting(false)
        }        

    }


    return(
        <main className="min-h-screen pt-50 max-w-xs mx-auto">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <label className="font-semibold">Name</label>
                    <input 
                        name="name"
                        value={form.name}
                        type="text"
                        placeholder="Enter Name"
                        className="border p-2"
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="font-semibold">Date</label>
                    <input 
                        name="date"
                        value={form.date}
                        type="date"
                        className="border p-2"
                        onChange={handleChange}
                        required                       
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="font-semibold">Time</label>
                    <input 
                        name="time"
                        value={form.time}
                        type="time"
                        className="border p-2"
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="font-semibold">Location</label>
                    <input 
                        name="location"
                        value={form.location}
                        type="text"
                        placeholder="Enter Location"
                        className="border p-2"
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="font-semibold">Image</label>
                    <input 
                        name="image_url"
                        value={form.image_url}
                        type="text"
                        placeholder="Enter Image_Url"
                        className="border p-2"
                        onChange={handleChange}
                    />
                </div>
                <button
                    type="submit"
                    className="bg-orange-300 p-2"
                >
                    {submitting ? "Creating Event..." : "Create Event"}
                </button>
                {message && (
                    <p
                        className={
                            message.type === "success" ? "text-green-600" : "text-red-600"
                        }
                    >
                        {message.text}
                    </p>
                )}
            </form>
        </main>
    )
}