

export default async function EventDetailsPage(
    {params} : {params: Promise<{ id: string}> }
) {

    const { id } = await params;
    console.log("Id is ->",id)
    const eventId = Number(id)
    console.log(eventId)

    const response = await fetch(
        `http://localhost:3002/api/events/${eventId}`,
        {cache : "no-store"}
    );

    if(!response.ok){
        throw new Error(`Failed to fetch event: ${response.status}`)
    }
    const event = await response.json();


    return(
        <main className="pt-50 max-w-lg mx-auto">
            <h1>Hello from Event's detail page</h1>
            <p>{event.name}</p>
            <p>{event.time}</p>
            
        </main>
    )
}