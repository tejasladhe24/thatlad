import { DEFAULT_PROJECT_ENVIRONMENTS } from "../constants/defaults"
import type {
  EnvironmentRecord,
  IEnvironmentDao,
  IEnvironmentValidator,
} from "../ports/environment-dao"
import { createId } from "../utils/id"
import { slugify } from "../utils/slugify"

export class EnvironmentSlugTakenError extends Error {
  constructor(slug: string) {
    super(`Environment slug already exists: ${slug}`)
    this.name = "EnvironmentSlugTakenError"
  }
}

export class EnvironmentBranchTakenError extends Error {
  constructor(branch: string) {
    super(`Environment branch already mapped: ${branch}`)
    this.name = "EnvironmentBranchTakenError"
  }
}

export interface CreateEnvironmentInput {
  organizationId: string
  projectId: string
  name: string
  slug?: string
  branch: string
}

export interface UpdateEnvironmentInput {
  id: string
  name?: string
  slug?: string
  branch?: string
}

export class EnvironmentService implements IEnvironmentValidator {
  constructor(private readonly environmentDao: IEnvironmentDao) {}

  listByProjectId(projectId: string): Promise<EnvironmentRecord[]> {
    return this.environmentDao.listByProjectId(projectId)
  }

  listByOrganizationId(organizationId: string): Promise<EnvironmentRecord[]> {
    return this.environmentDao.listByOrganizationId(organizationId)
  }

  getEnvironment(id: string): Promise<EnvironmentRecord | null> {
    return this.environmentDao.findById(id)
  }

  async areValidForProject(
    projectId: string,
    environmentIds: string[]
  ): Promise<boolean> {
    if (environmentIds.length === 0) return false
    const uniqueIds = [...new Set(environmentIds)]
    const existing = await this.environmentDao.listByProjectId(projectId)
    const known = new Set(existing.map((item) => item.id))
    return uniqueIds.every((id) => known.has(id))
  }

  async create(input: CreateEnvironmentInput): Promise<EnvironmentRecord> {
    const name = input.name.trim()
    const branch = input.branch.trim()
    const slug = (
      input.slug?.trim() ? input.slug.trim() : slugify(name)
    ).toLowerCase()

    if (!name || !branch || !slug) {
      throw new Error("INVALID_INPUT")
    }

    const slugTaken = await this.environmentDao.findByProjectSlug(
      input.projectId,
      slug
    )
    if (slugTaken) throw new EnvironmentSlugTakenError(slug)

    const branchTaken = await this.environmentDao.findByProjectBranch(
      input.projectId,
      branch
    )
    if (branchTaken) throw new EnvironmentBranchTakenError(branch)

    const now = new Date()
    const record: EnvironmentRecord = {
      id: createId("env"),
      organizationId: input.organizationId,
      projectId: input.projectId,
      name,
      slug,
      branch,
      createdAt: now,
      updatedAt: now,
    }
    await this.environmentDao.insert(record)
    return record
  }

  async update(
    input: UpdateEnvironmentInput
  ): Promise<EnvironmentRecord | null> {
    const existing = await this.environmentDao.findById(input.id)
    if (!existing) return null

    const name = input.name?.trim() ?? existing.name
    const branch = input.branch?.trim() ?? existing.branch
    const slug = (
      input.slug?.trim()
        ? input.slug.trim()
        : input.name?.trim()
          ? slugify(input.name.trim())
          : existing.slug
    ).toLowerCase()

    if (!name || !branch || !slug) {
      throw new Error("INVALID_INPUT")
    }

    if (slug !== existing.slug) {
      const slugTaken = await this.environmentDao.findByProjectSlug(
        existing.projectId,
        slug
      )
      if (slugTaken) throw new EnvironmentSlugTakenError(slug)
    }

    if (branch !== existing.branch) {
      const branchTaken = await this.environmentDao.findByProjectBranch(
        existing.projectId,
        branch
      )
      if (branchTaken) throw new EnvironmentBranchTakenError(branch)
    }

    const next: EnvironmentRecord = {
      ...existing,
      name,
      slug,
      branch,
      updatedAt: new Date(),
    }
    await this.environmentDao.update(next)
    return next
  }

  async delete(id: string): Promise<boolean> {
    const existing = await this.environmentDao.findById(id)
    if (!existing) return false
    await this.environmentDao.delete(id)
    return true
  }

  /**
   * Seeds the four default branch mappings when the Project has none yet.
   * Safe to call repeatedly — no-ops when environments already exist.
   */
  async seedDefaults(input: {
    organizationId: string
    projectId: string
  }): Promise<EnvironmentRecord[]> {
    const existing = await this.environmentDao.listByProjectId(input.projectId)
    if (existing.length > 0) return existing

    const created: EnvironmentRecord[] = []
    for (const defaults of DEFAULT_PROJECT_ENVIRONMENTS) {
      created.push(
        await this.create({
          organizationId: input.organizationId,
          projectId: input.projectId,
          name: defaults.name,
          slug: defaults.slug,
          branch: defaults.branch,
        })
      )
    }
    return created
  }
}
