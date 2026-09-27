import multer from "multer";

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
});

export default {
  single(fieldName: string) {
    return upload.single(fieldName);
  },
  multiple(fieldName: string) {
    return upload.array(fieldName, 10);
  },
};