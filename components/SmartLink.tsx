import Link from "next/link";
import type { ComponentProps } from "react";
import { isExternal } from "@/lib/site";

/** Internal links use next/link; external ones open in a new tab. */
export function SmartLink({ href, ...rest }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  if (isExternal(href)) return <a href={href} target="_blank" rel="noopener noreferrer" {...rest} />;
  return <Link href={href} {...rest} />;
}
