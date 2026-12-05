import Image from "next/image";
import { profile } from "@/data/portfolio";
import ContactForm from "./ContactForm";
import { GithubIcon, LinkedinIcon, MailIcon, PhoneIcon } from "./icons";
import { SectionHeading } from "./Section";

const handle = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Every way to reach me, one card each (no hover hint; the icon turning red is enough)
const methods = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: MailIcon, external: false },
  {
    label: "LinkedIn",
    value: handle(profile.socials.linkedin).replace("linkedin.com/", ""),
    href: profile.socials.linkedin,
    icon: LinkedinIcon,
    external: true,
  },
  { label: "GitHub", value: `@${profile.handles.github}`, href: profile.socials.github, icon: GithubIcon, external: true },
  { label: "Call", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}`, icon: PhoneIcon, external: false },
];

const nav = [
  { href: "#about", label: "About" },
  { href: "#education", label: "Education" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#activity", label: "Activity" },
];

// Site footer doubling as the contact section (the navbar's Contact link targets #contact):
// a big photo with the message beside the contact cards and the form, then a slim bottom bar.
export default function Footer() {
  return (
    <footer id="contact" className="mx-auto w-full max-w-[68rem] px-4 sm:px-6">
      <div className="border-t border-border/40 pt-12 sm:pt-16">
        <SectionHeading label="Contact" />

        <div className="grid gap-3.5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          {/* Left: a big photo with the message laid over its foot */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] border border-border bg-card sm:aspect-[16/11] lg:aspect-auto lg:min-h-full">
            <Image
              src={profile.photo}
              alt={profile.name}
              fill
              sizes="(min-width: 1024px) 460px, 100vw"
              className="object-cover object-[50%_25%]"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black from-15% via-black/60 via-45% to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-[22px] sm:p-7">
              <h3 className="font-display text-[26px] font-bold leading-[1.1] text-white sm:text-[30px]">
                Let&apos;s build something together.
              </h3>
              <p className="mt-2.5 max-w-sm text-[13px] leading-relaxed text-white/70">
                Reach me on any of these, or send a message. It lands straight in my inbox and I usually reply within a
                day.
              </p>
            </div>
          </div>

          {/* Right: the ways to reach me, then the form */}
          <div className="flex flex-col gap-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              {methods.map(({ label, value, href, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  // Compact: icon on the left, name and value beside it
                  className="group relative flex min-h-[85px] items-center gap-3.5 overflow-hidden rounded-[20px] border border-border bg-card px-4 py-3 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-red-500/50"
                >
                  <span className="flex size-[42px] shrink-0 items-center justify-center rounded-xl border border-border transition-colors duration-300 group-hover:border-red-500 group-hover:bg-red-500 group-hover:text-[#140404]">
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-bold leading-tight">{label}</span>
                    <span className="mt-0.5 block break-all font-mono text-xs text-muted-foreground">{value}</span>
                  </span>
                </a>
              ))}
            </div>

            <div className="flex-1 rounded-[20px] border border-border bg-card p-[22px]">
              <h3 className="mb-4 font-display text-[22px] font-bold leading-[1.15]">Or send a message here.</h3>
              <ContactForm />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3.5 border-t border-border py-[22px] font-mono text-xs text-muted-foreground sm:pb-[26px]">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-[18px]">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-foreground">
                {n.label}
              </a>
            ))}
          </nav>
          <a href="#top" className="transition-colors hover:text-red-500">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
