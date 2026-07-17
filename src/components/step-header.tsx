import { Check } from 'lucide-preact'
const labels = ['Identity', 'About', 'Preferences', 'Review']
export function StepHeader({ current }: { current: number }) {
  return (
    <div class="grid grid-cols-4 gap-1">
      {labels.map((label, index) => (
        <div
          class={`border-t-2 pt-2 ${index < current ? 'border-[#3c8a74]' : index === current ? 'border-[#d29d32]' : 'border-[#dbe1dc]'}`}
        >
          <div class="flex items-center gap-1.5">
            <span
              class={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${index < current ? 'bg-[#3c8a74] text-white' : index === current ? 'bg-[#f4e6bd] text-[#896117]' : 'bg-[#e8ece9] text-[#8a948e]'}`}
            >
              {index < current ? <Check size={11} /> : index + 1}
            </span>
            <span class="hidden truncate text-[10px] font-semibold text-[#6c7771] sm:block">
              {label}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
