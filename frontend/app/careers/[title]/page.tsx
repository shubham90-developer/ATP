import type { Metadata } from "next";
import { Suspense } from "react";
import CareerDetails from "./components/CareerDetails";

export const metadata: Metadata = {
  title: "Careers | AL THARWANEYA",
  description: "Explore career opportunities and apply to join AL THARWANEYA.",
};

type Props = {
  params: Promise<{ title: string }>;
};

async function CareerContent({ params }: Props) {
  // The existing [title] folder receives the backend job slug.
  const { title: slug } = await params;
  return <CareerDetails slug={slug} />;
}

export default function CareerDetailsPage({ params }: Props) {
  return (
    <main>
      <Suspense
        fallback={
          <div className="p-10 text-center" role="status">
            Loading...
          </div>
        }
      >
        <CareerContent params={params} />
      </Suspense>
    </main>
  );
}
