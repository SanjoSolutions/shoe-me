"use client"

import { useTranslations } from "next-intl"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Address } from "@/lib/types/shop"

interface AddressFormProps {
  address: Address
  onChange: (address: Address) => void
  prefix?: string
}

export function AddressForm({ address, onChange, prefix = "" }: AddressFormProps) {
  const t = useTranslations("checkout")

  const handleChange = (field: keyof Address, value: string) => {
    onChange({ ...address, [field]: value })
  }

  const fieldId = (field: string) => `${prefix}${field}`

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor={fieldId("name")}>{t("address.name")}</Label>
        <Input
          id={fieldId("name")}
          value={address.name}
          onChange={(e) => handleChange("name", e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor={fieldId("line1")}>{t("address.line1")}</Label>
        <Input
          id={fieldId("line1")}
          value={address.line1}
          onChange={(e) => handleChange("line1", e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor={fieldId("line2")}>{t("address.line2")}</Label>
        <Input
          id={fieldId("line2")}
          value={address.line2 || ""}
          onChange={(e) => handleChange("line2", e.target.value)}
          placeholder={t("address.line2Placeholder")}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor={fieldId("city")}>{t("address.city")}</Label>
          <Input
            id={fieldId("city")}
            value={address.city}
            onChange={(e) => handleChange("city", e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor={fieldId("state")}>{t("address.state")}</Label>
          <Input
            id={fieldId("state")}
            value={address.state}
            onChange={(e) => handleChange("state", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor={fieldId("postal_code")}>{t("address.postalCode")}</Label>
          <Input
            id={fieldId("postal_code")}
            value={address.postal_code}
            onChange={(e) => handleChange("postal_code", e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor={fieldId("country")}>{t("address.country")}</Label>
          <Input
            id={fieldId("country")}
            value={address.country}
            onChange={(e) => handleChange("country", e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor={fieldId("phone")}>{t("address.phone")}</Label>
        <Input
          id={fieldId("phone")}
          type="tel"
          value={address.phone || ""}
          onChange={(e) => handleChange("phone", e.target.value)}
          placeholder={t("address.phonePlaceholder")}
        />
      </div>
    </div>
  )
}
