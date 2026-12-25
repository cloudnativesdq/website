import Image from "next/image";
import { cn } from "@/lib/utils";
import logo from "../../_ds/style-guide/assets/logo/horizontal.svg";

// The horizontal logo, read from the style-guide submodule. It carries the community name, so its alt text
// is the accessible name of the wrapping link. Place the file as it is: never recolor or stretch it.
export default function BrandLockup({ className }: { className?: string }) {
  return (
    <Image
      src={logo}
      alt="Cloud Native Santo Domingo"
      loading="eager"
      className={cn("h-12 w-auto", className)}
    />
  );
}
