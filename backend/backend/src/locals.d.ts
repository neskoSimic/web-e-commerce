export {};

declare module "express-serve-static-core" {
  interface Locals {
    user?: { user_id: string; username: string };
  }
}
