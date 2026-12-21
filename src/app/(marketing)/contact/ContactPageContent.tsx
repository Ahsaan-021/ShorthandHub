import Link from "next/link";

// The old form only pretended to send, so it stays off until there is a real address to deliver to.
export function ContactPageContent() {
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold sm:text-4xl">Contact</h1>
      <p>Messages cannot be sent from this page yet. A contact address will be added here.</p>
      <Link href="/dictionary" className="font-medium underline underline-offset-4">
        Back to the converter
      </Link>
    </div>
  );
}
