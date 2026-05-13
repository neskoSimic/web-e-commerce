import { DataSource } from "typeorm";
import { Order } from "./entities/Order";
import { Product } from "./entities/Product";
import { User } from "./entities/User";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: "db",
  port: 5432,
  username: "postgres",
  password: "postgres",
  database: "chatapp",
  synchronize: true,
  entities: [User, Product, Order],
});
