export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center bg-brand-mist">
      <div className="relative w-12 h-12 mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-white/5" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-cyan animate-spin" />
      </div>
      <p className="text-sm text-gray-500 font-medium">{text}</p>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-5 animate-pulse">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-11 h-11 bg-white/5 rounded-xl shrink-0" />
        <div className="flex-1">
          <div className="h-4 bg-white/5 rounded-lg w-3/4 mb-2" />
          <div className="h-3 bg-white/5 rounded-lg w-1/2" />
        </div>
      </div>
      <div className="flex gap-3 mb-3">
        <div className="h-3 bg-white/5 rounded-lg w-20" />
        <div className="h-3 bg-white/5 rounded-lg w-24" />
        <div className="h-3 bg-white/5 rounded-lg w-16" />
      </div>
      <div className="h-3 bg-white/5 rounded-lg w-full mb-2" />
      <div className="h-3 bg-white/5 rounded-lg w-2/3" />
    </div>
  )
}
