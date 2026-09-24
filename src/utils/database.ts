import mongoose from "mongoose";
import { DATABASE_URL } from "./env";
import UserModel from "../models/user.model";

const connect = async () => {
    try {
        await mongoose.connect(DATABASE_URL, {
            dbName: "db-acara-v1"
        });
        await UserModel.init();

        return Promise.resolve("Database connected!");

    } catch (error) {
        return Promise.reject(error);
    }
}

export default connect;
