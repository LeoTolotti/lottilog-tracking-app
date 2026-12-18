"use strict";
const bcrypt = require("bcryptjs");
const { Model } = require("sequelize");

const SALT_ROUNDS = 10;
const isHash = (value) => typeof value === "string" && value.startsWith("$2");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Tracking, { foreignKey: "userId" });
    }

    /**
     * Checks a password. Accounts created before passwords were hashed are
     * upgraded to a bcrypt hash on their first successful login.
     */
    async checkPassword(plain) {
      if (isHash(this.password)) {
        return bcrypt.compare(plain, this.password);
      }
      if (this.password !== plain) return false;
      this.password = await bcrypt.hash(plain, SALT_ROUNDS);
      await this.save();
      return true;
    }

    // Never send the password hash to clients
    toJSON() {
      const { password, ...values } = this.get();
      return values;
    }
  }

  User.init(
    {
      name: DataTypes.STRING,
      password: DataTypes.STRING,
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
};
