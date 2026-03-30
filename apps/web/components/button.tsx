type ButtonProps = {
  href: string;
  variant?: "primary" | "secondary" | "outline" | "dark";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
};

export function Button({
  href,
  variant = "primary",
  size = "md",
  children,
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-full font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2";

  const variants = {
    primary: "bg-brand-500 text-white hover:bg-brand-600 shadow-md shadow-brand-500/20",
    secondary: "bg-white text-brand-900 hover:bg-brand-50",
    outline: "border-2 border-brand-500 text-brand-600 hover:bg-brand-50",
    dark: "bg-brand-900 text-white hover:bg-brand-800",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-6 py-3.5 text-base sm:px-8 sm:py-4 sm:text-lg",
  };

  return (
    <a href={href} className={`${base} ${variants[variant]} ${sizes[size]}`}>
      {children}
    </a>
  );
}
