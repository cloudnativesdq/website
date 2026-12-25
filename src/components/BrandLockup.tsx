import Image from "next/image";
import { cn } from "@/lib/utils";

// The horizontal logo from cloudnativesdq/brand-kit. It carries the community name, so its alt text
// is the accessible name of the wrapping link. Place the file as it is: never recolor or stretch it.
export default function BrandLockup({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/horizontal.svg"
      alt="Cloud Native Santo Domingo"
      width={940}
      height={300}
      loading="eager"
      className={cn("h-12 w-auto", className)}
    />
  );
}
