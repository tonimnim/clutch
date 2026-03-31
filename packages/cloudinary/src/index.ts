import { getCloudinary } from "./client";

export { getCloudinary } from "./client";

export async function uploadImage(
  file: Buffer | string,
  options?: {
    folder?: string;
    publicId?: string;
    transformation?: { width?: number; height?: number; crop?: string };
  }
): Promise<{ url: string; publicId: string }> {
  const cloudinary = getCloudinary();

  // Convert Buffer to base64 data URI if needed
  let source: string;
  if (Buffer.isBuffer(file)) {
    source = `data:image/jpeg;base64,${file.toString("base64")}`;
  } else {
    source = file;
  }

  const uploadOptions: Record<string, unknown> = {};

  if (options?.folder) {
    uploadOptions.folder = options.folder;
  }

  if (options?.publicId) {
    uploadOptions.public_id = options.publicId;
  }

  if (options?.transformation) {
    uploadOptions.transformation = [
      {
        width: options.transformation.width,
        height: options.transformation.height,
        crop: options.transformation.crop,
      },
    ];
  }

  const result = await cloudinary.uploader.upload(source, uploadOptions);

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function deleteImage(publicId: string): Promise<void> {
  const cloudinary = getCloudinary();
  await cloudinary.uploader.destroy(publicId);
}

export function getImageUrl(
  publicId: string,
  options?: { width?: number; height?: number; crop?: string }
): string {
  const cloudinary = getCloudinary();

  const transformation: Record<string, unknown> = {
    fetch_format: "auto",
    quality: "auto",
  };

  if (options?.width) transformation.width = options.width;
  if (options?.height) transformation.height = options.height;
  if (options?.crop) transformation.crop = options.crop;

  return cloudinary.url(publicId, {
    transformation: [transformation],
    secure: true,
  });
}
