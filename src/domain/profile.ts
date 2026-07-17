import { z } from 'zod'
export type ProfileDraft = {
  displayName: string
  username: string
  headline: string
  bio: string
  phone: string
  timezone: string
  location: string
  avatar: string
  skills: string[]
  visibility: 'team' | 'public' | 'private'
  emailDigest: boolean
  mentions: boolean
  productNews: boolean
}
export const initialProfile: ProfileDraft = {
  displayName: 'Alex Morgan',
  username: 'alexmorgan',
  headline: 'Product designer building calmer tools',
  bio: 'I turn complicated workflows into focused, approachable products.',
  phone: '+1 415 555 0136',
  timezone: 'America/Los_Angeles',
  location: 'San Francisco, CA',
  avatar: '',
  skills: ['Product design', 'Research'],
  visibility: 'team',
  emailDigest: true,
  mentions: true,
  productNews: false,
}
export const identitySchema = z.object({
  displayName: z.string().trim().min(2, 'Enter your display name'),
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9_]{3,20}$/, 'Use 3-20 lowercase letters, numbers, or underscores'),
  headline: z
    .string()
    .trim()
    .min(8, 'Add a short professional headline')
    .max(80, 'Keep the headline under 80 characters'),
})
export const detailsSchema = z.object({
  bio: z
    .string()
    .trim()
    .min(20, 'Tell teammates a little more about you')
    .max(240, 'Keep the bio under 240 characters'),
  phone: z.string().min(1, 'Enter a phone number'),
  timezone: z.string().min(1),
  location: z.string().min(2, 'Enter your location'),
})
export const suggestions = [
  'Product design',
  'Research',
  'Design systems',
  'Prototyping',
  'Strategy',
  'Data analysis',
  'Engineering',
  'Operations',
]
