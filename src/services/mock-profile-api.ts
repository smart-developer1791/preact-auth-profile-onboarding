import type { ProfileDraft } from '../domain/profile'
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
export async function checkUsername(username: string) {
  await wait(550)
  if (['admin', 'alex', 'support'].includes(username))
    throw new Error(`@${username} is already taken`)
  return { available: true, suggestion: `${username}${Math.floor(Math.random() * 90 + 10)}` }
}
export async function saveProfile(profile: ProfileDraft) {
  await wait(950)
  return {
    id: crypto.randomUUID(),
    handle: `@${profile.username}`,
    completion: 100,
    updatedAt: new Date().toISOString(),
  }
}
