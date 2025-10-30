import { Type } from "@fastify/type-provider-typebox";

export const uploadImageSchema = {
  tags: ['upload'],
  description: 'Upload an image',
  consumes: ['multipart/form-data'],
  body: Type.Object({
    file: Type.Any({
      type: 'string',
      format: 'binary',
    })
  }, { $id: 'UploadImageSchema' }),
  response: {
    200: Type.Object({
      url: Type.String({ description: 'URL of the uploaded image' })
    })
  }
}; 