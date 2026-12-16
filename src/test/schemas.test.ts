import { describe, expect, it } from "vitest";

import { applicationSchema, fieldErrors } from "@/lib/schemas";

const valid = {
  full_name: "Ada Obi",
  email: "  Ada@Example.com ",
  phone: "+234 801 234 5678",
  country: "Nigeria",
  reason: "",
};

describe("membership application rules", () => {
  it("accepts a complete application and normalises the email so duplicates match", () => {
    const parsed = applicationSchema.parse(valid);
    expect(parsed.email).toBe("ada@example.com");
  });

  it("rejects an application without a valid email, phone, name or country", () => {
    const result = applicationSchema.safeParse({ ...valid, full_name: "", email: "nope", phone: "abc", country: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(fieldErrors(result.error)).sort()).toEqual(["country", "email", "full_name", "phone"]);
    }
  });
});
