/** Default Project environments seeded on create (exact branch mapping). */
export const DEFAULT_PROJECT_ENVIRONMENTS = [
  {
    name: "Production",
    slug: "production",
    branch: "main",
  },
  {
    name: "Release Candidate",
    slug: "release-candidate",
    branch: "rc",
  },
  {
    name: "QA",
    slug: "qa",
    branch: "qa",
  },
  {
    name: "Development",
    slug: "development",
    branch: "dev",
  },
] as const
