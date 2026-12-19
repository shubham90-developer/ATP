import type { Metadata } from "next";
import { Suspense } from "react";
import ContactUs from "./components/ContactUs";

export const metadata: Metadata = {
  title: "Contact Us | AL THARWANEYA",
  description: "Contact ATP for property services and request a quote.",
};

type Props = {
  searchParams: Promise<{ source?: string | string[] }>;
};

async function ContactContent({ searchParams }: Props) {
  const params = await searchParams;
  const source = params.source === "quote" ? "quote" : "contact";
  return <ContactUs key={source} source={source} />;
}

export default function ContactUsPage({ searchParams }: Props) {
  return (
    <main>
      <Suspense
        fallback={
          <div className="p-10 text-center" role="status">
            Loading...
          </div>
        }
      >
        <ContactContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
