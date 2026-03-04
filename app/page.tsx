import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Link2,
  BarChart3,
  Shield,
  Zap,
  Globe,
  Copy,
} from "lucide-react";
import { SignedIn, SignedOut, SignUpButton } from "@clerk/nextjs";

const features = [
  {
    icon: Link2,
    title: "Shorten Any URL",
    description:
      "Transform long, unwieldy URLs into clean, memorable short links in seconds.",
  },
  {
    icon: BarChart3,
    title: "Track Clicks",
    description:
      "Monitor how your links perform with real-time click analytics and insights.",
  },
  {
    icon: Shield,
    title: "Secure & Reliable",
    description:
      "Your links are protected and always available with our robust infrastructure.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description:
      "Redirects happen in milliseconds, ensuring the best experience for your visitors.",
  },
  {
    icon: Globe,
    title: "Share Anywhere",
    description:
      "Use your short links on social media, emails, messages, or anywhere online.",
  },
  {
    icon: Copy,
    title: "One-Click Copy",
    description:
      "Copy your shortened links instantly with a single click and share with ease.",
  },
];

const steps = [
  {
    step: "1",
    title: "Paste your URL",
    description: "Enter the long URL you want to shorten.",
  },
  {
    step: "2",
    title: "Get your short link",
    description: "We generate a compact, shareable link instantly.",
  },
  {
    step: "3",
    title: "Share & track",
    description: "Share your link and monitor its performance over time.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-col">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center gap-6 px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
          <Link2 className="h-4 w-4" />
          Simple. Fast. Powerful.
        </div>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Shorten your links,{" "}
          <span className="text-primary">amplify your reach</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Create short, memorable links in seconds. Track clicks, manage all
          your URLs in one place, and share smarter.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <SignedOut>
            <SignUpButton mode="modal">
              <Button size="lg" className="px-8">
                Get Started for Free
              </Button>
            </SignUpButton>
            <Button variant="outline" size="lg" asChild>
              <Link href="#features">See Features</Link>
            </Button>
          </SignedOut>
          <SignedIn>
            <Button size="lg" className="px-8" asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </SignedIn>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-muted/40 px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Everything you need to manage your links
            </h2>
            <p className="mt-3 text-muted-foreground">
              Powerful features to help you shorten, share, and track your URLs
              effortlessly.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-3 text-3xl font-bold tracking-tight">
            How it works
          </h2>
          <p className="mb-12 text-muted-foreground">
            Get started with your first short link in under a minute.
          </p>
          <div className="grid gap-8 sm:grid-cols-3">
            {steps.map(({ step, title, description }) => (
              <div key={step} className="flex flex-col items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {step}
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary px-4 py-20 text-primary-foreground">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight">
            Start shortening your links today
          </h2>
          <p className="mb-8 text-primary-foreground/80">
            Join thousands of users who trust Link Shortener to manage and track
            their links.
          </p>
          <SignedOut>
            <SignUpButton mode="modal">
              <Button
                size="lg"
                variant="secondary"
                className="px-8"
              >
                Create Free Account
              </Button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Button size="lg" variant="secondary" className="px-8" asChild>
              <Link href="/dashboard">Open Dashboard</Link>
            </Button>
          </SignedIn>
        </div>
      </section>
    </main>
  );
}
