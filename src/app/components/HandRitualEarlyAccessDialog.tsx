"use client"

import { useNewsletterSubscription } from "@lib/hooks/use-newsletter-subscription"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog"

export function HandRitualEarlyAccessDialog({ open, onOpenChange }: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { email, setEmail, message, isSuccess, isPending, handleSubmit } =
    useNewsletterSubscription("early-access")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-none border-black/10 bg-[#edede2] px-7 py-12 text-black shadow-2xl sm:max-w-[560px] sm:px-14 sm:py-16">
        <div className="mx-auto w-full max-w-sm text-center">
          <span aria-hidden="true" className="mx-auto mb-8 block h-px w-12 bg-[#545d4a]/50" />
          <DialogTitle className="font-american-typewriter text-3xl font-normal leading-tight sm:text-4xl">
            Coming to the Sink
          </DialogTitle>
          <DialogDescription className="mt-5 font-din-arabic text-base leading-relaxed text-black/65">
            An exfoliating hand wash and a nourishing hand lotion. Two considered compositions for the skin, the senses and the space around the sink.
          </DialogDescription>
          <form onSubmit={handleSubmit} className="mt-8 space-y-3 text-left">
            <label htmlFor="hand-ritual-email" className="sr-only">Email address</label>
            <input
              id="hand-ritual-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={isPending}
              aria-describedby={message ? "hand-ritual-feedback" : undefined}
              className="w-full border border-black/25 bg-transparent px-4 py-3.5 font-din-arabic text-base text-black placeholder:text-black/45 focus:border-[#545d4a] focus:outline-none focus:ring-1 focus:ring-[#545d4a] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-[#545d4a] px-5 py-3.5 font-din-arabic text-sm tracking-wide text-white transition-colors hover:bg-[#414a38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#545d4a] disabled:cursor-wait disabled:opacity-60"
            >
              {isPending ? "Submitting..." : "Get Early Access"}
            </button>
            {message && (
              <p id="hand-ritual-feedback" role={isSuccess ? "status" : "alert"} className={`pt-2 font-din-arabic text-sm leading-relaxed ${isSuccess ? "text-[#414a38]" : "text-red-700"}`}>
                {message}
              </p>
            )}
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
