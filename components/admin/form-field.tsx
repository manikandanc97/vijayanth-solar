import {
  FormField as BaseFormField,
  type FormFieldProps as BaseFormFieldProps,
} from "@/components/ui/form-field";

export type FormFieldProps = Omit<BaseFormFieldProps, "surface">;

/**
 * Admin CMS form field wrapper reusing the canonical FormField primitive
 * on light white/cream CMS surfaces.
 */
export function FormField(props: FormFieldProps) {
  return <BaseFormField surface="light" {...props} />;
}
