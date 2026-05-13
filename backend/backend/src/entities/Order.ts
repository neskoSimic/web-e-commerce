import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./Product";
import { User } from "./User";

@Entity()
export class Order {
  @PrimaryGeneratedColumn("uuid")
  order_id!: string;

  @Column("float")
  value!: number;

  @Column("int")
  quantity!: number;

  @ManyToOne(() => User, { eager: true })
  user!: User;

  @ManyToOne(() => Product, { eager: true })
  product!: Product;

  @CreateDateColumn()
  created_at!: Date;
}
