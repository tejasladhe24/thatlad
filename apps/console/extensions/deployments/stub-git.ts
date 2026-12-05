/**
 * Stub git metadata for Deployments filters.
 *
 * Real author lists will come from the connected Project git remote once
 * that API exists. Until then, this deterministic list keeps the Author
 * filter reviewable without implying live repo access.
 */

const STUB_AUTHORS = [
  "Ada Lovelace",
  "Alan Turing",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Barbara Liskov",
  "Donald Knuth",
  "Ken Thompson",
  "Brian Kernighan",
  "Radia Perlman",
] as const

export function listStubGitAuthors(_organizationId: string): string[] {
  return [...STUB_AUTHORS]
}
