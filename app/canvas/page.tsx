import type { Metadata } from "next";
import { CanvasPage } from "@/components/canvas/CanvasPage";

export const metadata: Metadata = {
  title: "Chizma taxtasi | Avrangzeb Abdujalilov",
  description:
    "Brauzerda ishlaydigan kichik chizma taxtasi: shakllar, ularga bog'lanadigan strelkalar, qalam va matn. Chizma avtomatik saqlanadi va PNG bo'lib yuklanadi.",
};

export default function Page() {
  return <CanvasPage />;
}
