import { v2 as cloudinary } from "cloudinary";
import Multer from "multer";


import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} from "./env";

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const toDataURL = (file: Express.Multer.File) => {
  const b64 = Buffer.from(file.buffer).toString("base64");
  const dataURL = `data:${file.mimetype};base64,${b64}`;
  return dataURL;
}

export default {
  async uploadSingle(file: Express.Multer.File) {
    const fileDataURL = toDataURL(file);
    return cloudinary.uploader.upload(fileDataURL, {
      resource_type: "auto",
    });
  },

  async uploadMultiple(files: Express.Multer.File[]) {
    const uploadBatch = files.map((item) => this.uploadSingle(item));
    return Promise.all(uploadBatch);
  },

  async remove(
    publicId: string,
    resourceType: "image" | "video" | "raw" = "image"
  ) {
    return cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  },
};
