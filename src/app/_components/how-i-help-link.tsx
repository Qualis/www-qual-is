import Link from "next/link";
import { goToSection } from "@/lib/glide";

interface Props {
  readonly className: string;
  readonly onClick?: () => void;
}

export function HowIHelpLink({ className, onClick }: Props) {
  return (
    <Link
      href="/#services"
      className={className}
      {...(onClick && { onClick })}
      onNavigate={(navigation) => {
        const services = document.getElementById("services");
        if (services) {
          navigation.preventDefault();
          goToSection(services);
        }
      }}
    >
      How I help
    </Link>
  );
}
