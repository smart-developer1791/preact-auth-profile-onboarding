import { Bell, CheckCircle2, Globe2, LockKeyhole, MapPin, UsersRound } from 'lucide-preact'
import type { ProfileDraft } from '../domain/profile'
export function ProfilePreview({
  profile,
  completion,
}: {
  profile: ProfileDraft
  completion: number
}) {
  const Visibility =
    profile.visibility === 'public'
      ? Globe2
      : profile.visibility === 'team'
        ? UsersRound
        : LockKeyhole
  return (
    <aside class="bg-[#183e39] p-5 text-white lg:flex lg:min-h-[690px] lg:flex-col lg:p-7">
      <div class="flex items-center justify-between">
        <p class="text-xs font-semibold text-[#8ed2c3]">LIVE PROFILE PREVIEW</p>
        <span class="rounded bg-white/10 px-2 py-1 text-[10px]">{completion}% COMPLETE</span>
      </div>
      <div class="mt-5 overflow-hidden rounded-md border border-white/10 bg-white text-[#25241f] shadow-xl">
        <div class="h-20 bg-[#d8b65b]" />
        <div class="px-5 pb-5">
          <div class="-mt-9 flex h-18 w-18 items-center justify-center overflow-hidden rounded-md border-4 border-white bg-[#e6ebe5] text-xl font-bold text-[#2e695d]">
            {profile.avatar ? (
              <img
                class="h-full w-full object-cover"
                src={profile.avatar}
                alt="Selected profile avatar"
              />
            ) : (
              profile.displayName
                .split(' ')
                .map(value => value[0])
                .join('')
                .slice(0, 2)
            )}
          </div>
          <h2 class="mt-3 text-lg font-semibold">{profile.displayName || 'Your name'}</h2>
          <p class="text-xs font-semibold text-[#34806f]">@{profile.username || 'username'}</p>
          <p class="mt-3 text-sm leading-5 text-[#59645e]">
            {profile.headline || 'Your professional headline will appear here.'}
          </p>
          <div class="mt-4 flex items-center gap-2 text-xs text-[#77817c]">
            <MapPin size={13} />
            {profile.location || 'Location'}
          </div>
          <div class="mt-4 flex flex-wrap gap-1.5">
            {profile.skills.length ? (
              profile.skills.map(skill => (
                <span class="rounded bg-[#edf2ee] px-2 py-1 text-[10px] font-semibold text-[#52635b]">
                  {skill}
                </span>
              ))
            ) : (
              <span class="text-xs text-[#8a938e]">Add a few skills</span>
            )}
          </div>
          <div class="mt-5 flex items-center justify-between border-t border-[#e3e8e4] pt-4 text-xs">
            <span class="inline-flex items-center gap-1.5 text-[#647069]">
              <Visibility size={14} />
              {profile.visibility === 'team'
                ? 'Workspace members'
                : profile.visibility === 'public'
                  ? 'Public profile'
                  : 'Only you'}
            </span>
            <CheckCircle2 size={16} class="text-[#3e9a78]" />
          </div>
        </div>
      </div>
      <div class="mt-auto hidden rounded-md border border-white/10 bg-black/10 p-4 lg:block">
        <Bell size={17} class="text-[#e1c367]" />
        <p class="mt-3 text-sm font-semibold">Preview updates instantly</p>
        <p class="mt-1 text-xs leading-5 text-white/50">
          The profile can later be hydrated from the same API response used by your account
          settings.
        </p>
      </div>
    </aside>
  )
}
