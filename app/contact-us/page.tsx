import Header from "@/app/_components/Header";
import { Mail, MessageSquare, Github } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900">Contact Us</h1>
          <p className="mt-3 text-gray-500 text-lg">
            Have a question or feedback? We&apos;d love to hear from you.
          </p>
        </div>

        <div className="bg-white rounded-2xl border shadow-sm p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-xl shrink-0">
              <Mail className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Email</p>
              <p className="text-sm text-gray-500 mt-0.5">For general enquiries and support</p>
              <a
                href="mailto:hello@wanderai.app"
                className="text-sm text-primary hover:underline mt-1 block"
              >
                hello@wanderai.app
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-xl shrink-0">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Feedback</p>
              <p className="text-sm text-gray-500 mt-0.5">
                Found a bug or have a feature request? Let us know — we read everything.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-xl shrink-0">
              <Github className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Open Source</p>
              <p className="text-sm text-gray-500 mt-0.5">
                WanderAI is a university project built with Next.js, Claude AI & Prisma.
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          We typically respond within 48 hours.
        </p>
      </div>
    </div>
  );
}
