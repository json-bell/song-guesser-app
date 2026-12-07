import Link from "next/link";
import ThemeSetting from "../theme-setting/theme-setting";

// On every page. Settings live here (UI v2 adds the closeness colour setting).
const SiteHeader = () => {
  return (
    <header className="flex justify-between items-center gap-4 px-6 py-3 border-b border-border bg-surface">
      <Link href="/" className="text-lg font-bold">
        Swiftle
      </Link>
      <ThemeSetting />
    </header>
  );
};

export default SiteHeader;
