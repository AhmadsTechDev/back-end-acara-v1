import mongoose from "mongoose";
import { DATABASE_NAME, DATABASE_URL } from "./env";

const connect = async () => {
  try {
    await mongoose.connect(DATABASE_URL, {
      dbName: DATABASE_NAME,
    });
    return `Database connected: ${mongoose.connection.name}`;
  } catch (error) {
    return Promise.reject(error);
  }
};

export default connect;
