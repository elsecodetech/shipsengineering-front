import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Phone, MapPin } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import { SlideUp } from "@/components/animations/slide-up"

export const metadata = {
  title: "Contact | ShipsEngine",
  description: "Get in touch with the ShipsEngine team for inquiries, collaborations, or technical support.",
}

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16 md:px-6 md:py-24">
      <FadeIn className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">Contact Us</h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Get in touch with the ShipsEngine team for inquiries, collaborations, or technical support
        </p>
      </FadeIn>

      <div className="mt-20 grid gap-10 md:grid-cols-2 lg:gap-16">
        <SlideUp>
          <div className="rounded-xl border bg-white p-8 shadow-md dark:border-gray-800 dark:bg-gray-950">
            <h2 className="mb-6 text-2xl font-bold tracking-tight">Send Us a Message</h2>
            <form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="first-name"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    First name
                  </label>
                  <Input
                    id="first-name"
                    placeholder="Enter your first name"
                    className="rounded-lg transition-all duration-300 focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-400"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="last-name"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Last name
                  </label>
                  <Input
                    id="last-name"
                    placeholder="Enter your last name"
                    className="rounded-lg transition-all duration-300 focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-400"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="rounded-lg transition-all duration-300 focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-400"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="subject"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Subject
                </label>
                <Input
                  id="subject"
                  placeholder="Enter the subject"
                  className="rounded-lg transition-all duration-300 focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-400"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Message
                </label>
                <Textarea
                  id="message"
                  placeholder="Enter your message"
                  className="min-h-[150px] rounded-lg transition-all duration-300 focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-400"
                />
              </div>
              <Button
                type="submit"
                className="w-full rounded-lg transition-all duration-300 hover:bg-sky-600 dark:hover:bg-sky-600"
              >
                Send Message
              </Button>
            </form>
          </div>
        </SlideUp>

        <FadeInStagger className="flex flex-col justify-between gap-8" faster>
          <FadeIn>
            <div className="rounded-xl border bg-white p-8 shadow-md dark:border-gray-800 dark:bg-gray-950">
              <h2 className="mb-6 text-2xl font-bold tracking-tight">Contact Information</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium">Email</h3>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">info@shipsengine.com</p>
                    <p className="text-gray-500 dark:text-gray-400">support@shipsengine.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium">Phone</h3>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">+1 (555) 123-4567</p>
                    <p className="text-gray-500 dark:text-gray-400">Mon-Fri, 9AM-5PM EST</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium">Office</h3>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">
                      123 Harbor Drive
                      <br />
                      Maritime District
                      <br />
                      Port City, PC 12345
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>

          <FadeIn>
            <div className="rounded-xl border bg-gradient-to-br from-sky-50 to-sky-100 p-8 shadow-md dark:border-gray-800 dark:bg-gradient-to-br dark:from-sky-950/50 dark:to-sky-900/30">
              <h3 className="mb-3 text-xl font-bold">Interested in Contributing?</h3>
              <p className="mb-4 text-gray-600 dark:text-gray-300">
                We're always looking for experienced marine engineers to share their knowledge and insights on our
                platform.
              </p>
              <Button
                variant="outline"
                asChild
                className="rounded-lg border-sky-200 bg-white/50 transition-all duration-300 hover:bg-white dark:border-sky-800/30 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <a href="mailto:contributors@shipsengine.com">Become a Contributor</a>
              </Button>
            </div>
          </FadeIn>
        </FadeInStagger>
      </div>
    </div>
  )
}
