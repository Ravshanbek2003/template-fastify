import { Type } from "@sinclair/typebox";

// Supplier yaratish uchun schema
export const createSupplierSchema = {
  body: Type.Object({
    storeName: Type.String({
      minLength: 2,
      maxLength: 100,
      description: "Do'kon nomi",
    }),
    products: Type.Array(
      Type.Object({
        name: Type.String({
          minLength: 2,
          maxLength: 100,
          description: "Mahsulot nomi",
        }),
        price: Type.Number({
          minimum: 0,
          description: "Mahsulot narxi",
        }),
        amount: Type.Number({
          minimum: 0,
          description: "Mahsulot miqdori",
        }),
        unit: Type.String({
          description: "O'lchov birligi",
        }),
      }),
      {
        minItems: 1,
        description: "Mahsulotlar ro'yxati",
      }
    ),
    debt: Type.Number({
      minimum: 0,
      description: "Qarzdorlik miqdori",
    }),
  }),
  response: {
    200: Type.Object({
      _id: Type.String(),
      storeName: Type.String(),
      products: Type.Array(
        Type.Object({
          name: Type.String(),
          price: Type.Number(),
          amount: Type.Number(),
          unit: Type.String(),
        })
      ),
      debt: Type.Number(),
      createdAt: Type.String(),
      updatedAt: Type.String(),
    }),
  },
};
