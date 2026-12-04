import EventsClient from "./EventsClient";
import { getEvents } from "@/lib/data";
export const revalidate = 60;
export const metadata = { title: "Eden Events", description: "Nuit du shopping tech, ateliers, dîners gala et rencontres des entrepreneurs tech à Lomé." };
export default async function Page() { return <EventsClient events={await getEvents()} />; }
