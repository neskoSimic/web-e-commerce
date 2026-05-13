import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "./User";

@Entity()
export class Product {
  @PrimaryGeneratedColumn("uuid")
  product_id!: string;

  @Column({ length: 40 })
  title!: string;

  @Column({ length: 200, nullable: true })
  description!: string | null;

  @Column("float")
  price!: number;

  @Column("int")
  quantity!: number;

  @Column()
  image_url!: string;

  @ManyToOne(() => User, { eager: true })
  creator!: User;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
