import { Link } from "@tanstack/react-router";
import type { HomeReading } from "@/lib/home-readings";

export function ReadingLink({ item, className }: { item: HomeReading; className: string }) {
  switch (item.kind) {
    case "method":
      return (
        <Link to="/how-to-memorize-biblical-hebrew-vocabulary" className={className}>
          {item.title}
        </Link>
      );
    case "learning-hebrabbai":
      return (
        <Link to="/learning-hebrabbai/$slug" params={{ slug: item.slug }} className={className}>
          {item.title}
        </Link>
      );
    case "teachings":
      return (
        <Link to="/blogs/$slug" params={{ slug: item.slug }} className={className}>
          {item.title}
        </Link>
      );
    default: {
      const exhaustive: never = item.kind;
      return exhaustive;
    }
  }
}
