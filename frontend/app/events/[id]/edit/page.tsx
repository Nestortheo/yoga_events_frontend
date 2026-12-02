import EventForm from "@/components/EventForm";


export default async function EditEvent(
    {params} : {params: Promise<{id: string}>}
){

    const { id } = await params;
    const eventId = Number(id)

    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}`,
        { cache: "no-store" }
    );
    if(!response.ok){
        throw new Error(`Failed to fetch event: ${response.status}`)
    }
    const event = await response.json();

     return (
        <main className="pt-50">
            <h1>EVENT EDITOR</h1>

            <EventForm event={event} />
        </main>
    );
}