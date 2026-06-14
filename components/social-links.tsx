import { Facebook, Instagram } from "lucide-react";

const links = [
  { href: "https://www.facebook.com/choochoochilli/", label: "Choo Choo Chilli on Facebook", Icon: Facebook },
  { href: "https://www.instagram.com/choochoochilli/", label: "Choo Choo Chilli on Instagram", Icon: Instagram },
];

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {links.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary transition hover:bg-[#fff1ee]"
        >
          <Icon className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
}
