/** A ball in light and shadow made of the marks of the sheet: dots, crosses and solid cells. */
export function Logo() {
  return (
    <p className="flex items-center gap-2 font-logo text-[1.75rem] leading-none font-bold tracking-[-0.035em]">
      {/* Same drawing as public/favicon.svg. */}
      <svg aria-hidden="true" viewBox="0 0 48 48" className="size-8 fill-none stroke-pen" strokeLinecap="round">
        <path d="M18.5 7.5h.01M29.5 7.5h.01M7.5 18.5h.01M18.5 18.5h.01M7.5 29.5h.01" strokeWidth="5.4" />
        <path d="M24 24l11 -11M24 13l11 11M13 35l11 -11M13 24l11 11" strokeWidth="3.4" />
        <path d="M35 13h11v11h-11zM24 24h11v11h-11zM35 24h11v11h-11zM13 35h11v11h-11zM24 35h11v11h-11z" className="fill-pen stroke-none" />
      </svg>
      penumbra
    </p>
  )
}
