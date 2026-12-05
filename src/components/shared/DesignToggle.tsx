import { useUIStore } from '../../stores/useUIStore'

export const DesignToggle = () => {
  const { designVersion, setDesignVersion } = useUIStore()

  return (
    <div
      className="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 rounded-full bg-white/90 px-4 py-3 shadow-2xl backdrop-blur-md ring-1 ring-black/5 dark:bg-zinc-900/90 dark:ring-white/10 transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 font-bold text-sm">
        UI
      </div>
      <div className="flex items-center gap-1 font-medium text-sm">
        <button
          onClick={() => setDesignVersion('v1')}
          className={`rounded-full px-3 py-1 transition-all ${
            designVersion === 'v1'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
              : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          V1
        </button>
        <button
          onClick={() => setDesignVersion('v2')}
          className={`rounded-full px-3 py-1 transition-all ${
            designVersion === 'v2'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
              : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          V2 (Premium)
        </button>
      </div>
    </div>
  )
}
