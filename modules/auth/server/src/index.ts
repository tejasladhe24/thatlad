export {
  createAuthModule,
  type AuthModule,
  type CreateAuthModuleDeps,
} from "./composition"
export { createConsoleAuth, type ConsoleAuth } from "./console-auth"
export { AuthController, type JsonResult } from "./controller/auth-controller"
export { PermissionGroupController } from "./controller/permission-group-controller"
export { AuthManager } from "./manager/auth-manager"
export type {
  ConsoleSession,
  IConsoleSessionResolver,
} from "./ports/console-session"
export {
  ConsoleAuthzService,
  type ConsoleActor,
} from "./service/console-authz-service"
