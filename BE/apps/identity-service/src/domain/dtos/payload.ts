import { UserRole } from '@app/common';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';

registerEnumType(UserRole, {
  name: 'UserRole',
});

@ObjectType()
export class UserPayload {
  @Field()
  id: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  fullName?: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field({ nullable: true })
  googleId?: string;

  @Field()
  isEmailVerified: boolean;

  @Field(() => [UserRole])
  roles: UserRole[];

  @Field({ nullable: true })
  stripeCustomerId?: string;

  @Field(() => Date, { nullable: true })
  lastLogin?: Date;

  @Field()
  isActive: boolean;
}