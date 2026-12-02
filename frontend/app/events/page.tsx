"use client"
import { useEffect, useState } from "react"
import { Event } from "@/app/types/types"

import Image from "next/image";
import EventInterestForm from "@/components/EventInterestForm";

import Link from "next/link";

import { useAuth } from "@/app/providers";

export default function Events(){
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);    

    const { isAuthenticated } = useAuth();

    useEffect(() => {
        async function getEvents(){
            try{
                setLoading(true);
                setError(null);

                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`)
                if(!response.ok){
                    throw new Error(`HTTP error: ${response.status}`)
                }

                const data:Event[] = await response.json()
                console.log(data)
                setEvents(data)
            } catch(err){
                setError("Failed to fetch events...")
            } finally{
                setLoading(false)
            }
        }
        getEvents();
    },[])

    async function handleDelete(eventId: number) {

        if (!confirm("Are you sure you want to delete this event?")) {
            return;
        }

        //adding token logic to delete function
        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:3002/api/events/${eventId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const text = await response.text();

        if (!response.ok) {
            console.error("Failed to delete event:", text);
            return;
        }

        setEvents(prev => prev.filter(event => event.id !== eventId));
        console.log("Deleted:", text);
    }

    return(
        <main className="max-w-6xl mx-auto pt-50">
            <h1 className="mb-10 text-center font-serif text-5xl text-[#2e2e2e]">
                Yoga Events
            </h1>
            {loading ? (
                <p>Loading events...</p>
            ) : error ? (
                <p>{error}</p>
            ) : events.length === 0 ? (
                <p>No events found...</p>
            ) : (
                <div className="flex flex-col gap-4">
                   {events.map((event) => {
                        const imageSrc =
                            event.image_url || "https://bhakticenter.org/testing2/wp-content/uploads/2019/07/foundations_of_kirtan_updated_7.jpg";

                        return (
                            <div
                                key={event.id}
                                className="
                                    flex
                                    h-60
                                    overflow-hidden
                                    rounded-3xl
                                    bg-[#f8f4ea]
                                    shadow-[0_8px_30px_rgba(90,70,35,0.10)]
                                    "
                            >
                                
                                    {/* Image */}
                                    <div className="w-[38%] shrink-0">
                                        <Image
                                            src={imageSrc}
                                            alt={event.name}
                                            width={600}
                                            height={400}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>

                                    {/* Event information */}
                                    <div className="flex flex-1 flex-col justify-center p-8">
                                        <span className="mb-4 w-fit rounded-full bg-[#e9dfcc] px-4 py-2 text-sm font-medium">
                                            Yoga Event
                                        </span>

                                        <h2 className="text-4xl font-serif text-[#2e2e2e]">
                                            {event.name}
                                        </h2>

                                    {/* Metadata */}
                                    <div className="flex flex-wrap justify-between">
                                        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#555]">
                                            <p>
                                                📅 {event.date.slice(0, 10)}
                                            </p>

                                            <p>
                                                🕐 {event.time.slice(0, 5)}
                                            </p>

                                            <p>
                                                📍 {event.location}
                                            </p>
                                        </div>
                                        <div className="flex gap-3">

                                            <Link
                                                href={`/events/${event.id}`}
                                                className="
                                                    rounded-full
                                                    border
                                                    border-[#56655e]
                                                    px-6
                                                    py-3
                                                    text-sm
                                                    font-medium
                                                    text-[#56655e]
                                                    transition
                                                    hover:bg-[#56655e]
                                                    hover:text-white
                                                "
                                            >
                                                Details →
                                            </Link>

                                            <button
                                                className="
                                                    rounded-full
                                                    bg-[#56655e]
                                                    px-6
                                                    py-3
                                                    text-sm
                                                    font-medium
                                                    text-white
                                                    transition
                                                    hover:bg-[#46554e]
                                                    cursor-pointer
                                                "
                                                onClick={() => setSelectedEvent(event)}
                                            >
                                                Interested →
                                            </button>

                                            
                                        </div>
                                    </div>
                                    {/* Admin actions */}
                                    {isAuthenticated && (
                                        <div className="mt-10 flex items-center gap-2 ">
                                        <Link
                                            href={`/events/${event.id}/edit`}
                                            className="
                                                rounded-full
                                                border
                                                border-[#b8aa92]
                                                px-4
                                                py-2
                                                text-sm
                                                font-medium
                                                text-[#6b6254]
                                                transition
                                                hover:bg-[#e9dfcc]
                                            "
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            onClick={() => handleDelete(event.id)}
                                            className="
                                                rounded-full
                                                border
                                                border-[#c98f8f]
                                                px-4
                                                py-2
                                                text-sm
                                                font-medium
                                                text-[#a34f4f]
                                                transition
                                                hover:bg-[#a34f4f]
                                                hover:text-white
                                                cursor-pointer
                                            "
                                        >
                                            Delete
                                        </button>
                                    </div>
                                    )}
        
                               </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {selectedEvent && (
                <EventInterestForm 
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                />
            )}
        </main>
    )
}