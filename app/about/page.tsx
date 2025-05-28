import Image from "next/image"
import { Wrench, Cpu, Ship, Award } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import { SlideUp } from "@/components/animations/slide-up"

export const metadata = {
  title: "About | ShipsEngine",
  description:
    "Learn about ShipsEngine, a platform dedicated to ship engine knowledge and marine engineering expertise.",
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16 md:px-6 md:py-24">
      <FadeIn className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">About ShipsEngine</h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          A platform dedicated to ship engine knowledge and marine engineering expertise
        </p>
      </FadeIn>

      <div className="mt-20 grid gap-12 md:grid-cols-2 md:gap-16">
        <SlideUp className="relative aspect-square overflow-hidden rounded-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 to-transparent"></div>
          <Image src="/placeholder.svg?height=600&width=600" alt="Ship engine room" fill className="object-cover" />
        </SlideUp>
        <FadeIn className="flex flex-col justify-center space-y-6">
          <h2 className="text-3xl font-bold tracking-tight">Our Mission</h2>
          <p className="text-gray-500 dark:text-gray-400">
            ShipsEngine was founded with a clear mission: to create a knowledge hub where marine engineers can share
            their expertise, insights, and experiences about ship engines and related technologies.
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            We believe that by fostering a community of experts and enthusiasts, we can contribute to the advancement of
            marine engineering practices, promote innovation, and help solve the complex challenges facing the maritime
            industry today.
          </p>
        </FadeIn>
      </div>

      <div className="mt-24">
        <FadeIn className="mb-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight">What We Offer</h2>
        </FadeIn>
        <FadeInStagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" faster>
          {[
            {
              icon: <Wrench className="h-10 w-10 text-sky-600 dark:text-sky-400" />,
              title: "Technical Insights",
              description: "In-depth technical articles about ship engines, maintenance, and troubleshooting.",
            },
            {
              icon: <Cpu className="h-10 w-10 text-sky-600 dark:text-sky-400" />,
              title: "Innovation Updates",
              description: "Latest developments in marine propulsion technology and engine design.",
            },
            {
              icon: <Ship className="h-10 w-10 text-sky-600 dark:text-sky-400" />,
              title: "Industry Trends",
              description: "Analysis of maritime industry trends affecting ship engine technology.",
            },
            {
              icon: <Award className="h-10 w-10 text-sky-600 dark:text-sky-400" />,
              title: "Expert Opinions",
              description: "Perspectives from experienced marine engineers and industry professionals.",
            },
          ].map((item, index) => (
            <FadeIn key={index}>
              <div className="group rounded-xl border bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
                <div className="mb-4 transition-transform duration-300 group-hover:scale-110">{item.icon}</div>
                <h3 className="mb-2 text-xl font-bold">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{item.description}</p>
              </div>
            </FadeIn>
          ))}
        </FadeInStagger>
      </div>

      <div className="mt-24">
        <FadeIn className="mb-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Our Expert Contributors</h2>
        </FadeIn>
        <FadeInStagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3" faster>
          {[1, 2, 3].map((i) => (
            <FadeIn key={i}>
              <div className="group flex flex-col items-center rounded-xl border bg-white p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
                <div className="mb-6 overflow-hidden rounded-full border-4 border-sky-100 dark:border-sky-900/30">
                  <Image
                    src={`/placeholder.svg?height=120&width=120&text=Engineer ${i}`}
                    alt={`Engineer ${i}`}
                    width={120}
                    height={120}
                    className="h-[120px] w-[120px] object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <h3 className="mb-1 text-xl font-bold">{`Engineer ${i}`}</h3>
                <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">{`Chief Engineer with ${
                  10 + i
                } years of experience`}</p>
                <p className="text-gray-500 dark:text-gray-400">
                  {`Specializing in ${
                    i === 1 ? "propulsion systems" : i === 2 ? "marine diesel engines" : "power management"
                  } and contributing valuable insights to our community.`}
                </p>
              </div>
            </FadeIn>
          ))}
        </FadeInStagger>
      </div>
    </div>
  )
}
