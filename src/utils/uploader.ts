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
};

const getFileInfoFromUrl = (fileUrl: string) => {
  const url = new URL(fileUrl);
  const pathParts = url.pathname.split("/").filter(Boolean);
  const uploadIndex = pathParts.indexOf("upload");
  const resourceType = pathParts[uploadIndex - 1];

  if (
    !url.hostname.endsWith("cloudinary.com") ||
    uploadIndex < 1 ||
    !["image", "video", "raw"].includes(resourceType)
  ) {
    throw new Error("URL Cloudinary tidak valid");
  }

  const publicIdParts = pathParts.slice(uploadIndex + 1);
  if (/^v\d+$/.test(publicIdParts[0] ?? "")) {
    publicIdParts.shift();
  }

  const lastPart = publicIdParts.pop();
  if (!lastPart) {
    throw new Error("Public ID tidak ditemukan");
  }

  const decodedParts = publicIdParts.map(decodeURIComponent);
  const decodedLastPart = decodeURIComponent(lastPart);
  decodedParts.push(decodedLastPart.replace(/\.[^/.]+$/, ""));

  return {
    publicId: decodedParts.join("/"),
    publicIdWithExtension: [...decodedParts.slice(0, -1), decodedLastPart].join("/"),
    resourceType: resourceType as "image" | "video" | "raw",
  };
};

export default {
  async uploadSingle(file: Express.Multer.File) {
    const fileDataURL = toDataURL(file);
    const isSvg =
      file.mimetype === "image/svg+xml" ||
      file.originalname.toLowerCase().endsWith(".svg");

    return cloudinary.uploader.upload(fileDataURL, {
      resource_type: "image",
      ...(isSvg ? { flags: "sanitize" } : {}),
    });
  },

  async uploadMultiple(files: Express.Multer.File[]) {
    const uploadBatch = files.map((item) => this.uploadSingle(item));
    return Promise.all(uploadBatch);
  },

  async remove(fileUrl: string) {
    const { publicId, publicIdWithExtension, resourceType } =
      getFileInfoFromUrl(fileUrl);
    const options = { resource_type: resourceType, invalidate: true };
    const result = await cloudinary.uploader.destroy(publicId, options);

    if (result.result === "not found" && publicIdWithExtension !== publicId) {
      return cloudinary.uploader.destroy(publicIdWithExtension, options);
    }

    return result;
  },
};
