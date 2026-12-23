export default function Frost({ size = "md", under = false, className = "" }) {
  const classes = [
    "festive-frost",
    size !== "md" && `festive-frost--${size}`,
    under && "festive-frost--under",
    className,
  ].filter(Boolean).join(" ");

  return <span aria-hidden="true" className={classes} />;
}
