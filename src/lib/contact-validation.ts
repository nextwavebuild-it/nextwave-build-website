import { z } from "zod";

export const contactSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(100, "Name is too long."),

    email: z
      .string()
      .trim()
      .max(254)
      .email("Please enter a valid email address."),

    phone: z
      .string()
      .trim()
      .max(30, "Phone number is too long.")
      .refine(
        (value) => value === "" || /^[+0-9\s().-]+$/.test(value),
        "Please enter a valid phone number.",
      ),

    programme: z.enum([
      "",
      "Technology & AI",
      "E-Commerce & Dropshipping",
      "Freelancing & Online Work",
      "General Enquiry",
    ]),

    subject: z.enum([
      "Course Information",
      "Registration Assistance",
      "Payment Assistance",
      "Technical Support",
      "Partnership Enquiry",
      "Other Enquiry",
    ]),

    message: z
      .string()
      .trim()
      .min(10, "Please enter at least 10 characters.")
      .max(3000, "Message cannot exceed 3000 characters."),
    website: z.string().max(0, "Invalid form submission."),
  })
  .strict();

export type ContactFormInput = z.infer<typeof contactSchema>;
