import Link from "next/link";
import { Arrow } from "./Icons";
export default function Action({
  href,
  children,
  className = "text-link",
  ...props
}) {
  return (
    <Link href={href} prefetch={false} className={className} {...props}>
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}
