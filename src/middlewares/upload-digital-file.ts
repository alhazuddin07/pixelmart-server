
import multer from "multer";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // Maximum 50 MB
    files: 1,
  },
});

export const uploadDigitalFile = upload.single("digitalFile");
