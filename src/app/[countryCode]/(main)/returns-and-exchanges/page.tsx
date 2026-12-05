"use client"

import { useEffect, useState } from "react"
import { Navigation } from "../../../components/Navigation"
import { ReturnsAndExchanges } from "../../../components/ReturnsAndExchanges"

export default function ReturnsAndExchangesPage() {
  const [isScrolled, setIsScrolled] = useState(false)

  // Handle scroll detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY
      setIsScrolled(scrollPosition > 50)
    }

    window.addEventListener("scroll", handleScroll)

    // Check initial scroll position
    handleScroll()

    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [])

  return (
    <>
      <Navigation isScrolled={isScrolled} forceBlackText={true} />
      <main>
        <ReturnsAndExchanges />
      </main>
    </>
  )
}
