import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Apex Coaching Centre — Student",
    short_name: "Apex Student",
    description: "Student portal for attendance, marks, homework, quizzes, and exam schedule.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f8",
    theme_color: "#005c47",
    icons: [],
  };
}
