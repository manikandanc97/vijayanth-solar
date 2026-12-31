"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { buildWhatsAppEnquiryLink } from "@/lib/utils/whatsapp";
import {
  type EnquiryFormValues,
  enquirySchema,
} from "@/lib/validations/enquiry";

export interface EnquiryFormProps {
  whatsappNumber: string | null;
  businessCategoryOptions: { value: string; label: string }[];
  submitLabel: string;
  manualSendNote: string;
  whatsappUnavailableNote: string;
}

interface SubmissionStatus {
  kind: "saved_with_whatsapp" | "saved_no_whatsapp" | "error";
  href: string | null;
  message: string;
}

export function EnquiryForm({
  whatsappNumber,
  businessCategoryOptions,
  submitLabel,
  manualSendNote,
  whatsappUnavailableNote,
}: EnquiryFormProps) {
  const [status, setStatus] = useState<SubmissionStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      businessCategory: "",
      message: "",
    },
  });

  const onSubmit = async (values: EnquiryFormValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          businessCategory: values.businessCategory ?? "",
          message: values.message ?? "",
          website: honeypot,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok: true; data: { id: string; createdAt: string } }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        const message =
          payload && !payload.ok
            ? payload.error?.message ||
              "We could not save your enquiry. Please check your details and try again."
            : "We could not save your enquiry. Please try again.";
        setStatus({
          kind: "error",
          href: null,
          message,
        });
        return;
      }

      const whatsappResult = buildWhatsAppEnquiryLink(whatsappNumber, values);
      reset();
      setHoneypot("");

      if (whatsappResult.isConfigured && whatsappResult.href) {
        setStatus({
          kind: "saved_with_whatsapp",
          href: whatsappResult.href,
          message:
            "Your enquiry has been saved. You can continue on WhatsApp with your details pre-filled and send it manually.",
        });
      } else {
        setStatus({
          kind: "saved_no_whatsapp",
          href: null,
          message:
            "Your enquiry has been saved successfully. Our team will review it and reach out to you.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        href: null,
        message:
          "Unable to reach the server. Your form details are preserved—please check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      id="whatsapp-enquiry-form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      {/* Honeypot field — hidden from real users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <FormField
        id="enquiry-name"
        label="Full Name"
        required
        surface="dark"
        error={errors.fullName?.message}
      >
        <Input
          id="enquiry-name"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          aria-invalid={errors.fullName ? true : undefined}
          aria-describedby={errors.fullName ? "enquiry-name-error" : undefined}
          className="border-subtle bg-cream text-dark placeholder:text-text-secondary/75 focus-visible:border-coral focus-visible:outline-coral"
          {...register("fullName")}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="enquiry-email"
          label="Email Address"
          required
          surface="dark"
          error={errors.email?.message}
        >
          <Input
            id="enquiry-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "enquiry-email-error" : undefined}
            className="border-subtle bg-cream text-dark placeholder:text-text-secondary/75 focus-visible:border-coral focus-visible:outline-coral"
            {...register("email")}
          />
        </FormField>

        <FormField
          id="enquiry-phone"
          label="Phone Number"
          required
          surface="dark"
          error={errors.phone?.message}
        >
          <div className="flex items-stretch">
            <span
              aria-hidden="true"
              className="inline-flex h-button shrink-0 items-center rounded-l-input border border-r-0 border-subtle bg-muted px-3 text-supporting font-medium text-forest"
            >
              +91
            </span>
            <Input
              id="enquiry-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Phone number"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={
                errors.phone ? "enquiry-phone-error" : undefined
              }
              className="rounded-l-none border-subtle bg-cream text-dark placeholder:text-text-secondary/75 focus-visible:border-coral focus-visible:outline-coral"
              {...register("phone")}
            />
          </div>
        </FormField>
      </div>

      <FormField
        id="enquiry-category"
        label="Interested In"
        surface="dark"
        error={errors.businessCategory?.message}
      >
        <Controller
          name="businessCategory"
          control={control}
          render={({ field }) => (
            <Select value={field.value || ""} onValueChange={field.onChange}>
              <SelectTrigger
                id="enquiry-category"
                aria-label="Business category"
                className="border-subtle bg-cream text-dark focus-visible:border-coral focus-visible:outline-coral"
              >
                <SelectValue placeholder="Select business category" />
              </SelectTrigger>
              <SelectContent>
                {businessCategoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>

      <FormField
        id="enquiry-message"
        label="Message"
        surface="dark"
        error={errors.message?.message}
      >
        <Textarea
          id="enquiry-message"
          rows={3}
          placeholder="Tell us about your requirements"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={
            errors.message ? "enquiry-message-error" : undefined
          }
          className="border-subtle bg-cream text-dark placeholder:text-text-secondary/75 focus-visible:border-coral focus-visible:outline-coral"
          {...register("message")}
        />
      </FormField>

      <div className="flex flex-col gap-3 pt-2">
        <Button
          type="submit"
          variant="coral"
          loading={isSubmitting}
          disabled={isSubmitting}
          className="group w-full"
          leadingIcon={<WhatsAppIcon className="h-5 w-5" />}
          trailingIcon={
            isSubmitting ? undefined : (
              <Send
                aria-hidden="true"
                className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            )
          }
        >
          {isSubmitting ? "Saving enquiry..." : submitLabel}
        </Button>
        <p className="text-center text-supporting text-cream">
          {manualSendNote}
        </p>
      </div>

      {status ? (
        <div
          role={status.kind === "error" ? "alert" : "status"}
          aria-live="polite"
          className="flex flex-col gap-2 rounded-input border border-border-dark bg-dark p-4 text-supporting text-cream"
        >
          {status.kind === "saved_with_whatsapp" && status.href ? (
            <>
              <p>{status.message}</p>
              <p className="text-xs text-text-inverse-muted">
                Note: Your WhatsApp message is not sent automatically until you
                confirm and send it in WhatsApp.
              </p>
              <a
                href={status.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 font-medium text-coral underline underline-offset-4 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Continue on WhatsApp</span>
              </a>
            </>
          ) : status.kind === "saved_no_whatsapp" ? (
            <>
              <p>{status.message}</p>
              <p className="text-text-inverse-muted">
                {whatsappUnavailableNote}
              </p>
            </>
          ) : (
            <p className="text-coral">{status.message}</p>
          )}
        </div>
      ) : null}
    </form>
  );
}
