import Header from "@/app/_components/Header";
import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "€0",
    period: "forever",
    description: "Perfect for trying out WanderAI",
    features: [
      "3 AI-generated trips per month",
      "Basic itinerary planning",
      "Hotel recommendations",
      "Interactive trip map",
      "Share trip links",
    ],
    cta: "Get started",
    href: "/create-new-trip",
    highlight: false,
  },
  {
    name: "Pro",
    price: "€9",
    period: "per month",
    description: "For frequent travellers who want more",
    features: [
      "Unlimited AI-generated trips",
      "Priority AI responses",
      "PDF itinerary export",
      "Advanced budget planning",
      "Weather forecasts per day",
      "Priority support",
    ],
    cta: "Coming soon",
    href: "#",
    highlight: true,
  },
  {
    name: "Team",
    price: "€24",
    period: "per month",
    description: "Plan together with friends or colleagues",
    features: [
      "Everything in Pro",
      "Up to 5 team members",
      "Collaborative trip editing",
      "Shared trip library",
      "Group budget splitting",
    ],
    cta: "Coming soon",
    href: "#",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Simple, transparent pricing</h1>
        <p className="mt-3 text-gray-500 text-lg max-w-xl mx-auto">
          Start for free. Upgrade when you need more.
        </p>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border bg-white p-6 shadow-sm flex flex-col gap-4 ${
                plan.highlight ? "border-primary ring-2 ring-primary/20 shadow-md" : ""
              }`}
            >
              {plan.highlight && (
                <span className="text-xs font-bold text-primary bg-primary/10 rounded-full px-3 py-0.5 w-fit">
                  Most Popular
                </span>
              )}
              <div>
                <p className="text-lg font-bold text-gray-900">{plan.name}</p>
                <div className="flex items-end gap-1 mt-1">
                  <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
                  <span className="text-sm text-gray-400 mb-1">/ {plan.period}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
              </div>

              <ul className="space-y-2 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <Check className="h-4 w-4 text-green-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link href={plan.href}>
                <Button
                  className="w-full"
                  variant={plan.highlight ? "default" : "outline"}
                  disabled={plan.cta === "Coming soon"}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-10 text-sm text-gray-400">
          No credit card required for the free plan. Pro & Team plans coming soon.
        </p>
      </div>
    </div>
  );
}
