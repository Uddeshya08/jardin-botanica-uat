"use client"

import { useEffect, useState } from "react"
import { Navigation } from "../../../components/Navigation"
import { PrivacyPolicy } from "../../../components/PrivacyPolicy"

export default function PrivacyPolicyPage() {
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
        <PrivacyPolicy />
      </main>
    </>
  )
}
