// Re-mounts on every navigation: a short wipe so page changes read as a cut between shots.
// Plain CSS animation, so the page is never hidden when JavaScript is off.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-wipe" />
      <div className="page-in">{children}</div>
    </>
  );
}
