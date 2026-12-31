export const uploadMB = process.env.PROJECT_UPLOAD_MB === "4" ? 4 : 8;
export const uploadLimit = uploadMB * 1024 * 1024;
