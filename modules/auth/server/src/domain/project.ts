export interface ProjectEntity {
  id: string
  organizationId: string
  name: string
  slug: string
  modules: string[]
  createdAt: Date
}
