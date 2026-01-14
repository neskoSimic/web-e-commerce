export {};

declare module "express-serve-static-core" {
  interface Request {
    user?: { user_id: string; username: string };
  }
}
