import { Bai_600 } from "@/components/fontAids/Fonts"
import { ArrowBentUpIcon, BoltIcon, MedalIcon, SheildIcon, StarIcon } from "@/static-data/images"
import Image from "next/image"

const icons = [
    SheildIcon, BoltIcon, StarIcon, ArrowBentUpIcon, MedalIcon
]
const RecognisedIndustryCard = ({text, index}: {text: string , index: number}) => {
  return (
    <div className="hover-card flex items-center justify-center rounded-full  BG-WHITE w-fit py-2.5 px-5  h-fit base-border-grey-100 bg-white">
        <div className="w-fit h-fit mr-2">
            <Image src={icons[index % icons.length]} alt='icon' width={13} height={13} /> 
        </div>
        
        <Bai_600 className="text-[13px] smaller-text-11  base-black-text" text={text} />
          
    </div>
  )
}

export default RecognisedIndustryCard