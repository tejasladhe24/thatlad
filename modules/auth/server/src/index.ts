export {
  createAuthModule,
  type AuthModule,
  type CreateAuthModuleDeps,
} from "./composition"
export { createConsoleAuth, type ConsoleAuth } from "./console-auth"
export { AuthController, type JsonResult } from "./controller/auth-controller"
export { AuthManager } from "./manager/auth-manager"
export type {
  ConsoleSession,
  IConsoleSessionResolver,
} from "./ports/console-session"
