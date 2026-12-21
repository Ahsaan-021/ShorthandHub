import Link from "next/link";
import { APP_NAME, NAV_LINKS } from "@/lib/constants";

const LINKS = [...NAV_LINKS, { href: "/about", label: "About" }];

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted-foreground hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}. Developed by{" "}
          <a
            href="https://ahsan-yousaf-portfolio.vercel.app/"
            target="_blank"
            rel="noopener"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Ahsan Yousaf
          </a>
        </p>
      </div>
    </footer>
  );
}
