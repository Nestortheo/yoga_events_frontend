export type Event = {
    id: number;
    name: string;
    date: string;
    time: string;
    location: string;
    image_url: string | null;
};

export type CreateEventData = {
    name: string;
    date: string;
    time: string;
    location: string;
    image_url: string;
};

export type Message = {
    type: "success" | "error";
    text: string;
} | null;

export type EventInterestFormProps = {
    event: Event;
    onClose: () => void;
};

export type CreateEventInterest = {
    name:string;
    email:string;
    phone:string;
    message:string
}