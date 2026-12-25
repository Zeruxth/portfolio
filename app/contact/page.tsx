import ContactForm from "@/components/ContactForm";
import { JsonLd, pageMeta } from "@/lib/meta";
import { contactGraph, sitePage } from "@/lib/seo";

export const metadata = pageMeta(sitePage("/contact/"));

export default function Contact() {
  return (
    <>
      <h1 className="sr-only">Contact</h1>
      <JsonLd data={contactGraph()} />
      <ContactForm />
    </>
  );
}
