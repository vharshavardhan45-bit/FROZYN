import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "FROZYN — AI Personal Trainer",
  description:
    "AI-powered personal trainer that detects exercise posture in real-time, provides form correction feedback, recommends personalized workouts, and tracks your fitness progress.",
  keywords: "AI trainer, fitness, posture detection, workout planner, exercise form, personal trainer",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <div className="app-layout">
          <Navbar />
          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
