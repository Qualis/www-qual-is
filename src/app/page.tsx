import { Metadata } from "next";
import { Hero } from "@/app/_components/hero";
import { Services } from "@/app/_components/services";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.qual.is",
  },
};

export default function Index() {
  return (
    <main>
      <Hero />
      <Services />
    </main>
  );
}
