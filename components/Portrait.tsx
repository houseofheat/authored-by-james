import Image from "next/image";
import type { Settings } from "@/lib/content";
import { urlFor } from "@/sanity/image";

/** The signed portrait: photo of James in a slow-moving matte metal frame, signature over the lower third. */
export function Portrait({ settings }: { settings: Settings }) {
  const src = urlFor(settings.portrait)?.width(1000).height(1300).fit("crop").url();
  return (
    <div className="portrait metal">
      <div className="portrait-photo">
        {src ? (
          <Image className="photo" src={src} alt="James" fill sizes="(min-width: 1024px) 500px, 100vw" priority />
        ) : (
          <div className="portrait-placeholder">Portrait of James</div>
        )}
        <div className="portrait-shade" />
        <Image className="portrait-signature" src="/brand/logo-white.png" alt="" width={1200} height={580} priority />
      </div>
      {settings.availability && <p className="availability">{settings.availability}</p>}
    </div>
  );
}
