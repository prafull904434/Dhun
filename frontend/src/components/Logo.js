/** The original Dhun logo is black on white; invert + screen blend turns it white on the dark theme. */
export default function Logo({ className = 'h-12' }) {
  return <img src="/Logof.png" alt="Dhun" className={`w-auto invert mix-blend-screen ${className}`} />;
}
