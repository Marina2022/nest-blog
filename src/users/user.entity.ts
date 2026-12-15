import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Post } from '../posts/post.entity';
import { Exclude } from 'class-transformer';

@Entity()
class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 96,
    nullable: false,
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 96,
    nullable: true,
  })
  lastName: string;

  @Column({
    type: 'varchar',
    length: 96,
    nullable: false,
    unique: true,
  })
  email: string;

  @Column({
    nullable: true,
    type: 'varchar',
    length: 96,
  })
  @Exclude()
  password?: string;

  @Column({
    nullable: true,
    type: 'varchar',
  })
  @Exclude()
  google_id?: string;

  @OneToMany(() => Post, (post: Post) => post.author)
  posts?: Post[];
}

export default User;