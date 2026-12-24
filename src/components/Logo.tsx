/** The official RLW brand mark (public/rlw-mark.png, transparent, gold). Size it with height and `w-auto`. */
export function Logo({ className = '' }: { className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}rlw-mark.png`} alt="RLW logo" width={480} height={440} decoding="async" draggable={false} className={`w-auto object-contain ${className}`} />
}
