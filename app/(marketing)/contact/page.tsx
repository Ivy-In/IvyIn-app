import { redirect } from "next/navigation";

// The Contact Us form now lives in the "Get Started" section of the home page. Old links and
// bookmarks to /contact land there.
export default function Contact() {
  redirect("/#contact");
}
