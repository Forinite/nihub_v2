import Link from "next/link"
import {Bai_700} from "../fontAids/Fonts"
import { ArrowRight } from "lucide-react"
import { ArrowBentRightIcon } from "../SVGAids/SVG"
// import { ArrowBentRightIcon } from "@/static-data/images"


// `lift` controls the small hover lift. Turn it off when the button's background
// lives on a wrapper element instead of the link itself (the arrow still nudges
// when the wrapper has the `hover-btn` class).
type LinkTempProps = {href: string, className?: string, linkIndex?: number, text: string, lift?: boolean}

export const LinkTemp1= ({href, className, linkIndex, text, lift = true}: LinkTempProps) => {
  return (
    <Link className={`${className} ${lift ? 'hover-btn' : ''} transition-all flex items-center justify-center space-x-2  capitalize`} href={href}>
       <Bai_700 text={text} />
       {linkIndex == 1  && 
       <div className="hover-arrow">
            <ArrowBentRightIcon  color="#2B1043" width="14" height="14"/>
       </div>
       } 
       {(linkIndex != 1  ) && 
          <ArrowRight className="w-3.5 h-3.5 hover-arrow" />
       } 
    </Link>
  )
}

export const LinkTemp2= ({href, className, linkIndex, text, lift = true}: LinkTempProps) => {
  return (
    <Link className={`${className} ${lift ? 'hover-btn' : ''} flex items-center justify-center space-x-2 `} href={href}>
       <Bai_700 text={text} />
      {linkIndex == 1  && 
          <div className="hover-arrow">
              <ArrowBentRightIcon  color="white" width="14" height="14"/>
          </div>
       } 
       {  ( linkIndex != 1  ) && 
          <ArrowRight className="w-3.5 h-3.5 hover-arrow" />
       } 
    </Link>
  )
}


