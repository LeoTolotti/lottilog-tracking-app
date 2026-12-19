import bcrypt from "bcryptjs";
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from "sequelize";

const SALT_ROUNDS = 10;
const isHash = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("$2");

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare password: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  /**
   * Checks a password. Accounts created before passwords were hashed are
   * upgraded to a bcrypt hash on their first successful login.
   */
  async checkPassword(plain: string): Promise<boolean> {
    if (isHash(this.password)) {
      return bcrypt.compare(plain, this.password);
    }
    if (this.password !== plain) return false;
    this.password = await bcrypt.hash(plain, SALT_ROUNDS);
    await this.save();
    return true;
  }

  // Never send the password hash to clients
  override toJSON(): Omit<InferAttributes<User>, "password"> {
    const { password: _password, ...values } = this.get();
    return values;
  }
}

export function initUser(sequelize: Sequelize): typeof User {
  User.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: DataTypes.STRING,
      password: DataTypes.STRING,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "User",
      hooks: {
        beforeSave: async (user) => {
          if (user.changed("password") && !isHash(user.password)) {
            user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
          }
        },
      },
    }
  );
  return User;
}
