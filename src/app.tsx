import type { ComponentChildren } from 'preact'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { del, get, set } from 'idb-keyval'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  MapPin,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-preact'
import { ProfilePreview } from './components/profile-preview'
import { StepHeader } from './components/step-header'
import {
  detailsSchema,
  identitySchema,
  initialProfile,
  suggestions,
  type ProfileDraft,
} from './domain/profile'
import { checkUsername, saveProfile } from './services/mock-profile-api'

type Errors = Record<string, string>
type NotificationKey = 'emailDigest' | 'mentions' | 'productNews'
const fields = (issues: { path: PropertyKey[]; message: string }[]) =>
  Object.fromEntries(issues.map(issue => [String(issue.path[0]), issue.message]))
const message = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function App() {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<ProfileDraft>(initialProfile)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [complete, setComplete] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    void get<ProfileDraft>('profile-onboarding-draft').then(saved => {
      if (saved) setProfile(saved)
      setReady(true)
    })
  }, [])
  useEffect(() => {
    if (ready && !complete) void set('profile-onboarding-draft', profile)
  }, [profile, ready, complete])

  const update = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => {
    setProfile(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
    setNotice('')
  }
  const completion = useMemo(() => {
    const checks = [
      profile.displayName,
      profile.username,
      profile.headline,
      profile.bio,
      profile.phone,
      profile.location,
      profile.skills.length,
      profile.visibility,
    ]
    return Math.round((checks.filter(Boolean).length / checks.length) * 100)
  }, [profile])
  const next = async () => {
    setNotice('')
    if (step === 0) {
      const parsed = identitySchema.safeParse(profile)
      if (!parsed.success) {
        setErrors(fields(parsed.error.issues))
        return
      }
      setBusy(true)
      try {
        await checkUsername(profile.username)
      } catch (error) {
        setErrors({ username: message(error) })
        setBusy(false)
        return
      }
      setBusy(false)
    }
    if (step === 1) {
      const parsed = detailsSchema.safeParse(profile)
      if (!parsed.success) {
        setErrors(fields(parsed.error.issues))
        return
      }
      if (!parsePhoneNumberFromString(profile.phone)?.isValid()) {
        setErrors({ phone: 'Enter a valid international phone number' })
        return
      }
    }
    setErrors({})
    setStep(value => Math.min(3, value + 1))
  }
  const finish = async () => {
    setBusy(true)
    setNotice('')
    try {
      await saveProfile(profile)
      setComplete(true)
      await del('profile-onboarding-draft')
    } catch (error) {
      setNotice(message(error))
    } finally {
      setBusy(false)
    }
  }
  const reset = () => {
    setProfile(initialProfile)
    setStep(0)
    setComplete(false)
    setErrors({})
    setNotice('')
    void del('profile-onboarding-draft')
  }
  const avatar = (file?: File) => {
    if (!file) return
    if (file.size > 2_000_000) {
      setNotice('Choose an image under 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => update('avatar', String(reader.result))
    reader.readAsDataURL(file)
  }
  const toggleSkill = (skill: string) =>
    update(
      'skills',
      profile.skills.includes(skill)
        ? profile.skills.filter(value => value !== skill)
        : [...profile.skills, skill].slice(0, 5),
    )

  if (!ready)
    return (
      <main class="flex min-h-screen items-center justify-center">
        <Loader2 class="animate-spin" />
      </main>
    )
  return (
    <main class="profile-backdrop min-h-screen p-3 sm:p-6 lg:p-9">
      <header class="mx-auto flex w-full max-w-[1160px] items-center justify-between pb-5">
        <div class="flex items-center gap-3">
          <span class="flex h-10 w-10 items-center justify-center rounded-md bg-[#d4a238] text-white">
            <Sparkles size={19} />
          </span>
          <div>
            <p class="text-sm font-bold">Mosaic</p>
            <p class="text-[10px] text-[#788078]">Team directory</p>
          </div>
        </div>
        <div class="flex items-center gap-2 text-xs font-semibold text-[#617068]">
          <span class="h-2 w-2 rounded-full bg-[#4b9d7c]" /> Draft saved locally
        </div>
      </header>
      <section class="mx-auto grid w-full max-w-[1160px] overflow-hidden rounded-md border border-[#d4dbd4] bg-white shadow-[0_24px_70px_rgba(45,67,55,.13)] lg:grid-cols-[minmax(0,1fr)_350px]">
        <div class="flex min-h-[690px] flex-col p-5 sm:p-8 lg:p-10">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-[#3a7c69]">SET UP YOUR PROFILE</p>
              <h1 class="mt-1 text-2xl font-semibold">Help your team know you</h1>
            </div>
            <button
              class="rounded-md p-2 text-[#707970] hover:bg-[#f0f3ef]"
              type="button"
              onClick={reset}
              title="Reset demo"
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <div class="mt-6">
            <StepHeader current={complete ? 4 : step} />
          </div>
          {complete ? (
            <Complete profile={profile} onReset={reset} />
          ) : (
            <>
              <div class="mx-auto mt-7 w-full max-w-2xl flex-1">
                {notice ? (
                  <div
                    class="mb-5 rounded-md border border-[#e2b9ad] bg-[#fff3ef] px-4 py-3 text-sm text-[#a3473b]"
                    role="alert"
                  >
                    {notice}
                  </div>
                ) : null}
                {step === 0 ? (
                  <IdentityStep profile={profile} errors={errors} update={update} avatar={avatar} />
                ) : null}
                {step === 1 ? (
                  <AboutStep
                    profile={profile}
                    errors={errors}
                    update={update}
                    toggleSkill={toggleSkill}
                  />
                ) : null}
                {step === 2 ? <PreferencesStep profile={profile} update={update} /> : null}
                {step === 3 ? <ReviewStep profile={profile} completion={completion} /> : null}
              </div>
              <div class="mt-8 flex items-center justify-between border-t border-[#e2e7e3] pt-5">
                {step > 0 ? (
                  <button
                    class="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-[#69746d] hover:bg-[#f0f3f0]"
                    type="button"
                    disabled={busy}
                    onClick={() => setStep(value => value - 1)}
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  class="inline-flex items-center gap-2 rounded-md bg-[#193e38] px-5 py-3 text-sm font-semibold text-white hover:bg-[#285f55]"
                  type="button"
                  disabled={busy}
                  onClick={() => void (step === 3 ? finish() : next())}
                >
                  {busy ? (
                    <Loader2 class="animate-spin" size={16} />
                  ) : step === 3 ? (
                    'Complete profile'
                  ) : (
                    'Continue'
                  )}
                  {!busy ? <ArrowRight size={16} /> : null}
                </button>
              </div>
            </>
          )}
        </div>
        <ProfilePreview profile={profile} completion={completion} />
      </section>
    </main>
  )
}

function IdentityStep({
  profile,
  errors,
  update,
  avatar,
}: {
  profile: ProfileDraft
  errors: Errors
  update: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void
  avatar: (file?: File) => void
}) {
  return (
    <div>
      <SectionTitle
        eyebrow="STEP 1 · IDENTITY"
        title="Start with the essentials"
        detail="Choose how your name and role appear across the workspace."
      />
      <div class="mt-6 grid gap-5 sm:grid-cols-[120px_1fr]">
        <label class="group relative flex h-28 w-28 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-dashed border-[#9eaaa2] bg-[#f1f4f0] text-[#607068]">
          {profile.avatar ? (
            <img class="h-full w-full object-cover" src={profile.avatar} alt="Avatar preview" />
          ) : (
            <div class="text-center">
              <Camera class="mx-auto" size={22} />
              <span class="mt-2 block text-[10px] font-semibold">ADD PHOTO</span>
            </div>
          )}
          <input
            class="sr-only"
            type="file"
            accept="image/*"
            onChange={event => avatar(event.currentTarget.files?.[0])}
          />
        </label>
        <div class="space-y-4">
          <Field label="Display name" error={errors.displayName}>
            <input
              autocomplete="name"
              value={profile.displayName}
              onInput={event => update('displayName', event.currentTarget.value)}
            />
          </Field>
          <Field label="Username" error={errors.username}>
            <div class="flex">
              <span class="text-[#89918b]">@</span>
              <input
                class="min-w-0 flex-1"
                autocomplete="username"
                value={profile.username}
                onInput={event =>
                  update(
                    'username',
                    event.currentTarget.value.toLowerCase().replace(/[^a-z0-9_]/g, ''),
                  )
                }
              />
            </div>
          </Field>
        </div>
      </div>
      <div class="mt-5">
        <Field label="Professional headline" error={errors.headline}>
          <input
            value={profile.headline}
            maxlength={80}
            onInput={event => update('headline', event.currentTarget.value)}
          />
        </Field>
        <p class="mt-1 text-right text-[10px] text-[#8a938d]">{profile.headline.length}/80</p>
      </div>
      <p class="mt-4 rounded-md bg-[#f2f6f3] px-4 py-3 text-xs text-[#627269]">
        Reserved username demo:{' '}
        <button
          class="font-semibold underline"
          type="button"
          onClick={() => update('username', 'admin')}
        >
          @admin
        </button>
      </p>
    </div>
  )
}

function AboutStep({
  profile,
  errors,
  update,
  toggleSkill,
}: {
  profile: ProfileDraft
  errors: Errors
  update: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void
  toggleSkill: (skill: string) => void
}) {
  return (
    <div>
      <SectionTitle
        eyebrow="STEP 2 · ABOUT"
        title="Add useful context"
        detail="These details help teammates collaborate across locations and time zones."
      />
      <div class="mt-6 space-y-5">
        <Field label="Short bio" error={errors.bio}>
          <textarea
            class="h-24 w-full resize-none border-0 outline-none"
            maxlength={240}
            value={profile.bio}
            onInput={event => update('bio', event.currentTarget.value)}
          />
        </Field>
        <div class="grid gap-4 sm:grid-cols-2">
          <Field label="Phone" error={errors.phone}>
            <input
              autocomplete="tel"
              value={profile.phone}
              onInput={event => update('phone', event.currentTarget.value)}
            />
          </Field>
          <Field label="Location" error={errors.location}>
            <input
              autocomplete="address-level2"
              value={profile.location}
              onInput={event => update('location', event.currentTarget.value)}
            />
          </Field>
        </div>
        <Field label="Time zone" error={errors.timezone}>
          <select
            value={profile.timezone}
            onChange={event => update('timezone', event.currentTarget.value)}
          >
            <option value="America/Los_Angeles">Pacific Time · UTC-8</option>
            <option value="America/New_York">Eastern Time · UTC-5</option>
            <option value="Europe/London">London · UTC+0</option>
            <option value="Europe/Berlin">Berlin · UTC+1</option>
            <option value="Asia/Tokyo">Tokyo · UTC+9</option>
          </select>
        </Field>
        <div>
          <p class="text-sm font-semibold">Skills and focus</p>
          <div class="mt-2 flex flex-wrap gap-2">
            {suggestions.map(skill => (
              <button
                class={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold ${profile.skills.includes(skill) ? 'border-[#5e9a85] bg-[#eaf5f0] text-[#2d705b]' : 'border-[#d5dcd6] text-[#6c766f]'}`}
                type="button"
                onClick={() => toggleSkill(skill)}
              >
                {profile.skills.includes(skill) ? <Check size={13} /> : null}
                {skill}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function PreferencesStep({
  profile,
  update,
}: {
  profile: ProfileDraft
  update: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void
}) {
  const notifications: {
    key: NotificationKey
    title: string
    detail: string
    icon: typeof Bell
  }[] = [
    {
      key: 'emailDigest',
      title: 'Weekly digest',
      detail: 'Highlights from your workspace',
      icon: Clock3,
    },
    {
      key: 'mentions',
      title: 'Mentions and replies',
      detail: 'When someone needs your attention',
      icon: MessageSquareText,
    },
    {
      key: 'productNews',
      title: 'Product news',
      detail: 'Occasional feature announcements',
      icon: Bell,
    },
  ]
  return (
    <div>
      <SectionTitle
        eyebrow="STEP 3 · PREFERENCES"
        title="Choose your defaults"
        detail="Set profile visibility and the notifications that matter to you."
      />
      <div class="mt-6 space-y-6">
        <div>
          <p class="text-sm font-semibold">Profile visibility</p>
          <div class="mt-3 grid gap-3 sm:grid-cols-3">
            {(
              [
                { id: 'team', label: 'Workspace', detail: 'Members only', icon: UsersRound },
                { id: 'public', label: 'Public', detail: 'Anyone with link', icon: Eye },
                { id: 'private', label: 'Private', detail: 'Only you', icon: UserRound },
              ] as const
            ).map(item => (
              <button
                class={`rounded-md border p-4 text-left ${profile.visibility === item.id ? 'border-[#4d8e79] bg-[#edf7f3]' : 'border-[#d7ddd8]'}`}
                type="button"
                onClick={() => update('visibility', item.id)}
              >
                <item.icon
                  size={19}
                  class={profile.visibility === item.id ? 'text-[#31745f]' : 'text-[#7a847e]'}
                />
                <span class="mt-3 block text-sm font-semibold">{item.label}</span>
                <span class="mt-1 block text-[11px] text-[#7a847e]">{item.detail}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p class="text-sm font-semibold">Notifications</p>
          <div class="mt-3 divide-y divide-[#e1e6e2] rounded-md border border-[#d7ddd8]">
            {notifications.map(item => (
              <Toggle
                checked={profile[item.key]}
                title={item.title}
                detail={item.detail}
                icon={item.icon}
                onChange={value => update(item.key, value)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ReviewStep({ profile, completion }: { profile: ProfileDraft; completion: number }) {
  return (
    <div>
      <SectionTitle
        eyebrow="STEP 4 · REVIEW"
        title="Everything looks ready"
        detail="Review the profile that will be saved to your workspace."
      />
      <div class="mt-6 grid gap-3 sm:grid-cols-2">
        <Review
          icon={UserRound}
          label="Identity"
          value={`${profile.displayName} · @${profile.username}`}
        />
        <Review
          icon={MapPin}
          label="Location"
          value={`${profile.location} · ${profile.timezone.split('/').pop()?.replace('_', ' ')}`}
        />
        <Review
          icon={UsersRound}
          label="Visibility"
          value={profile.visibility === 'team' ? 'Workspace members' : profile.visibility}
        />
        <Review
          icon={Bell}
          label="Notifications"
          value={`${[profile.emailDigest, profile.mentions, profile.productNews].filter(Boolean).length} enabled`}
        />
      </div>
      <div class="mt-5 rounded-md border border-[#d5ddd7] bg-[#f7f9f7] p-4">
        <p class="text-sm font-semibold">Profile completeness</p>
        <div class="mt-3 h-2 rounded bg-[#dfe5df]">
          <div class="h-full rounded bg-[#3f8d73]" style={{ width: `${completion}%` }} />
        </div>
        <p class="mt-2 text-xs text-[#737e76]">{completion}% · Ready to publish</p>
      </div>
    </div>
  )
}

function Complete({ profile, onReset }: { profile: ProfileDraft; onReset: () => void }) {
  return (
    <div class="m-auto max-w-lg py-10 text-center">
      <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#dff3e9] text-[#347b64]">
        <CheckCircle2 size={31} />
      </span>
      <p class="mt-6 text-xs font-bold text-[#347b64]">PROFILE READY</p>
      <h2 class="mt-2 text-3xl font-semibold">
        You are all set, {profile.displayName.split(' ')[0]}
      </h2>
      <p class="mt-3 text-sm leading-6 text-[#6e776f]">
        Your team profile is complete and ready for the directory. The mock API returned a reusable
        profile contract.
      </p>
      <button
        class="mt-6 inline-flex items-center gap-2 rounded-md bg-[#193e38] px-5 py-3 text-sm font-semibold text-white"
        type="button"
        onClick={onReset}
      >
        Build another profile <ArrowRight size={16} />
      </button>
    </div>
  )
}
function SectionTitle({
  eyebrow,
  title,
  detail,
}: {
  eyebrow: string
  title: string
  detail: string
}) {
  return (
    <div>
      <p class="text-xs font-bold text-[#3a7c69]">{eyebrow}</p>
      <h2 class="mt-2 text-xl font-semibold">{title}</h2>
      <p class="mt-2 text-sm leading-6 text-[#727b74]">{detail}</p>
    </div>
  )
}
function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ComponentChildren
}) {
  return (
    <label class="block">
      <span class="text-sm font-semibold">{label}</span>
      <div
        class={`mt-2 rounded-md border bg-white px-3 py-3 text-sm [&_input]:w-full [&_input]:border-0 [&_input]:outline-none [&_select]:w-full [&_select]:border-0 [&_select]:bg-white [&_select]:outline-none ${error ? 'border-[#c95e4f]' : 'border-[#ccd6ce] focus-within:border-[#3c806d]'}`}
      >
        {children}
      </div>
      {error ? <span class="mt-1 block text-xs text-[#b24b3f]">{error}</span> : null}
    </label>
  )
}
function Toggle({
  checked,
  title,
  detail,
  icon: Icon,
  onChange,
}: {
  checked: boolean
  title: string
  detail: string
  icon: typeof Bell
  onChange: (value: boolean) => void
}) {
  return (
    <button
      class="flex w-full items-center gap-3 p-4 text-left"
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <Icon size={18} class="text-[#6d7971]" />
      <span>
        <span class="block text-sm font-semibold">{title}</span>
        <span class="block text-xs text-[#79837d]">{detail}</span>
      </span>
      <span
        class={`ml-auto flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${checked ? 'bg-[#3d846e]' : 'bg-[#cbd2cd]'}`}
      >
        <span
          class={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : ''}`}
        />
      </span>
    </button>
  )
}
function Review({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound
  label: string
  value: string
}) {
  return (
    <div class="flex gap-3 rounded-md border border-[#d9dfda] p-4">
      <Icon size={18} class="mt-0.5 shrink-0 text-[#3b7c68]" />
      <div class="min-w-0">
        <p class="text-xs text-[#818a84]">{label}</p>
        <p class="mt-1 truncate text-sm font-semibold capitalize">{value}</p>
      </div>
    </div>
  )
}
