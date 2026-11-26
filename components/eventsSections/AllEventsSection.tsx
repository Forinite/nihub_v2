import { Filter } from "lucide-react"
import { Bai_700, Pop_400 } from "../fontAids/Fonts"
import SectionHeaderText from "../ui/SectionHeaderText"
import FilterableGrid from "../ui/FilterableGrid"
import EventCard from "./ui/EventCard"
import { getEvents } from "@/lib/supabase/events"

const filters = ['Hackathon', 'Workshop', 'Talk', 'Conference', 'Competition', 'Training']

const AllEventsSection = async () => {
  const events = await getEvents()

  // Rendered on the server and passed to the client-side filter as nodes
  // (an event's `icon` is a component, which can't cross to a client component).
  const items = events.map((event, index) => ({
    id: `${event.name}-${index}`,
    tags: [event.type],
    node: <EventCard event={event} />,
  }))

  return (
    <section className="py-20 md:py-28 md:px-8 px-6 max-w-[1022px] bg-white mx-auto">
        <div className="md:flex items-end justify-between">
            <div>
                <SectionHeaderText text="All Events"  />
                <Bai_700  className="text-[40px] md:text-[56px]  base-purple-text text-left   tracking-[-0.5px] leading-[70px] uppercase pt-4"  text="What's On" />
            </div>
            <div className="flex items-center  w-fit h-full gap-2">
                <Filter className="w-[13px] h-[13px]  base-purple-text-100" />
                <Pop_400 text="Filter by type."  className="text-[12px]  w-fit h-fit  text-end base-purple-text-100"/>
            </div>
        </div>

        <FilterableGrid
            label="Filter events by type"
            filters={filters}
            items={items}
            pillTextClassName="text-[11px] tracking-[0.55px]"
            gridClassName="pt-10 grid md:grid-cols-2 gap-6"
            emptyMessage="No {filter} events right now. Check back soon."
        />
    </section>
  )
}

export default AllEventsSection