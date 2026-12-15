import Image from "next/image";
import { PortableText, type PortableTextBlock, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/sanity/image";

const components: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      const url = urlFor(value)?.width(1400).url();
      return url ? <Image src={url} alt={value.alt || ""} width={1400} height={900} style={{ height: "auto" }} sizes="(min-width: 768px) 680px, 100vw" /> : null;
    },
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href || "#";
      const ext = /^https?:\/\//.test(href);
      return <a href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
    },
  },
};

export function PortableBody({ value }: { value?: PortableTextBlock[] }) {
  if (!value?.length) return null;
  return (
    <div className="prose">
      <PortableText value={value} components={components} />
    </div>
  );
}
