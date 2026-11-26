import { getCommunities } from "@/lib/supabase/communities"
import { Bai_700, Pop_400 } from "../fontAids/Fonts"
import SectionHeaderText from "../ui/SectionHeaderText"
import FilterableGrid from "../ui/FilterableGrid"
import CommunityCard from "./ui/CommunityCard"

const filters = ['Development', 'AI/ML', 'Security', 'Networking', 'Blockchain', 'Cloud', 'Internship', 'Community']



const AllCommuntiesSection = async () => {
  const communities = await getCommunities()

  // Cards are rendered here (server) and handed to the client-side filter as
  // nodes, because each community's `icon` is a component and can't be sent
  // to a client component directly. `index` is the original position, so a
  // card keeps its accent colour no matter which filter is active.
  const items = communities.map((community, index) => ({
    id: `${community.name}-${index}`,
    tags: [community.mainConcept, community.name, ...(community.keywords ?? [])],
    node: <CommunityCard community={community} index={index} />,
  }))

  return (
    <section className="md:max-w-[1022px] mx-auto py-28 px-8">
        <div className="md:flex items-end justify-between">
            <div>
                <SectionHeaderText text="All Communities"  />
                <Bai_700  className="text-[56px]  base-purple-text text-left w-96.25   tracking-[-0.5px] leading-[70px] uppercase pt-4"  text="Find Where You Belong" />
            </div>
            <div className="md:flex items-end justify-end w-full h-full ">
                <Pop_400 text="Every path into tech has a home at NIHUB."  className="text-[15px] max-w-70 h-fit md:pt-0 pt-6 leading-[26.25px] md:text-end base-purple-text-100"/>
            </div>
        </div>

        <FilterableGrid
            label="Filter communities"
            filters={filters}
            items={items}
            showAllCount
            pillTextClassName="text-[12px] tracking-[0.6px]"
            gridClassName="grid md:grid-cols-2 gap-6 pt-10"
            emptyMessage='No communities under "{filter}" yet. Check back soon.'
        />

    </section>
  )
}

export default AllCommuntiesSection