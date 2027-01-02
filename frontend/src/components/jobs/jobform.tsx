"use client";

import { createJob, updateJob } from "@/app/actions/actions";
import type { Job } from "@/types/job";
import {
  JOB_STATUS_OPTIONS,
  JOB_TYPE_OPTIONS,
  PRIORITY_OPTIONS,
  WORK_MODE_OPTIONS,
} from "@/types/job";
import { X } from "lucide-react";
import { useState, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

interface JobFormProps {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "view";
  job?: Job;
}

export default function JobForm({
  open,
  onClose,
  mode,
  job,
}: JobFormProps) {
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [success, setSuccess] = useState("");

  // Lock background scroll without causing the page to shift when the modal opens
  useLayoutEffect(() => {
    if (!open) return;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [open]);

  if (!open) return null;

  const isView = mode === "view";

async function handleSubmit(formData: FormData) {
  if (isPending) return;

  setError("");
  setSuccess("");
  setIsPending(true);

  try {
    const result =
      mode === "create"
        ? await createJob(formData)
        : await updateJob(formData);

    if (!result.success) {
      setError(result.error);
      setIsPending(false);
      return;
    }

    setSuccess(
      mode === "create"
        ? "Job added successfully"
        : "Job updated successfully"
    );

    setTimeout(() => onClose(), 900);
  } catch (submitError) {
    console.error("Failed to submit job form:", submitError);
    setError(
      "The save could not be confirmed. Refresh the page, then check your jobs before trying again."
    );
  } finally {
    setIsPending(false);
  }
}

  const handleClose = () => {
    setError("");
    onClose();
  };

  return createPortal(
    <>
      <style>{`
        .jobform-card {
          max-height: 92vh;
        }
        @supports (height: 100dvh) {
          .jobform-card {
            max-height: 92dvh;
          }
        }
      `}</style>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60] isolate overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              onClick={handleClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md"
            />

            {/* Modal Container */}
            <div className="relative flex min-h-full items-center justify-center p-2 sm:p-4">
              <motion.div
                onClick={(e) => e.stopPropagation()}
                initial={{
                  opacity: 0,
                  scale: 0.96,
                  y: 20,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.96,
                  y: 20,
                }}
                transition={{
                  duration: 0.2,
                  ease: "easeOut",
                }}
                className="jobform-card relative z-[70] flex w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0B1220] shadow-2xl"
              >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#0B1220] px-4 py-3 sm:py-4 sm:px-6">
                  <h2 className="text-lg font-bold text-white sm:text-2xl">
                    {mode === "create"
                      ? "Add New Job"
                      : mode === "edit"
                      ? "Update Job"
                      : "Job Details"}
                  </h2>
                  <button
                    onClick={handleClose}
                    className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Form (Scrollable on Mobile) */}
                <form
                  action={handleSubmit}
                  onSubmit={() => setIsPending(true)}
                  className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6"
                >
                  {mode === "edit" && job?.id && (
                    <input type="hidden" name="id" value={job.id} />
                  )}

                  {error && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-2">
                      <p className="text-sm text-red-400">{error}</p>
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="text-sm font-medium text-red-300 underline underline-offset-2 hover:text-white"
                      >
                        Refresh page
                      </button>
                    </div>
                  )}

                  {success && (
                    <p className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-900/10 px-4 py-2 text-sm text-emerald-400">
                      {success}
                    </p>
                  )}

                  {/* Fields Grid */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <Field
                      label="Company"
                      name="company"
                      defaultValue={job?.company ?? ""}
                      disabled={isView}
                    />
                    <Field
                      label="Role"
                      name="role"
                      defaultValue={job?.role ?? ""}
                      disabled={isView}
                    />
                    <Field
                      label="Location"
                      name="location"
                      defaultValue={job?.location ?? ""}
                      disabled={isView}
                    />
                    <Field
                      label="Job URL"
                      name="jobUrl"
                      type="url"
                      defaultValue={job?.jobUrl ?? ""}
                      disabled={isView}
                    />
                    <Field
                      label="Salary Min"
                      name="salaryMin"
                      type="number"
                      defaultValue={job?.salaryMin ?? ""}
                      disabled={isView}
                    />
                    <Field
                      label="Salary Max"
                      name="salaryMax"
                      type="number"
                      defaultValue={job?.salaryMax ?? ""}
                      disabled={isView}
                    />
                    <Field
                      label="Applied Date"
                      name="appliedDate"
                      type="date"
                      defaultValue={
                        job?.appliedDate
                          ? new Date(job.appliedDate).toISOString().split("T")[0]
                          : ""
                      }
                      disabled={isView}
                    />
                    <Dropdown
                      label="Job Type"
                      name="jobType"
                      options={JOB_TYPE_OPTIONS}
                      selected={job?.jobType ?? "FULL_TIME"}
                      disabled={isView}
                    />
                    <Dropdown
                      label="Work Mode"
                      name="workMode"
                      options={WORK_MODE_OPTIONS}
                      selected={job?.workMode ?? "ONSITE"}
                      disabled={isView}
                    />
                    <Dropdown
                      label="Status"
                      name="status"
                      options={JOB_STATUS_OPTIONS}
                      selected={job?.status ?? "WISHLIST"}
                      disabled={isView}
                    />
                    <Dropdown
                      label="Priority"
                      name="priority"
                      options={PRIORITY_OPTIONS}
                      selected={job?.priority ?? "MEDIUM"}
                      disabled={isView}
                    />
                    <div className="sm:col-span-2 xl:col-span-3">
                      <label className="mb-1.5 block text-sm font-medium text-zinc-300">
                        Notes
                      </label>
                      <textarea
                        name="notes"
                        rows={3}
                        disabled={isView}
                        defaultValue={job?.notes ?? ""}
                        className="w-full rounded-lg border border-white/10 bg-[#111827] px-4 py-2 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 transition-all"
                        placeholder="Add any additional notes..."
                      />
                    </div>
                  </div>

                  {/* Buttons (Sticky on Mobile) */}
                  <div className="sticky bottom-0 mt-6 flex flex-col-reverse gap-3 border-t border-white/10 bg-[#0B1220] pt-4 pb-1 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full rounded-lg border border-white/10 px-5 py-2.5 text-zinc-300 hover:bg-white/5 transition-colors sm:w-auto"
                    >
                      Close
                    </button>
                    {!isView && (
<button
  type="submit"
  disabled={isPending}
  className="w-full rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 transition-colors sm:w-auto"
>
  {isPending
    ? "Saving..."
    : mode === "create"
    ? "Add Job"
    : "Update Job"}
</button>
                    )}
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
}

// Field Component
function Field({
  label,
  name,
  type = "text",
  defaultValue,
  disabled,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-300">
        {label}
      </label>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        className="w-full rounded-lg border border-white/10 bg-[#111827] px-4 py-2 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 transition-all placeholder:text-zinc-500"
        placeholder={`Enter ${label}`}
      />
    </div>
  );
}

// Dropdown Component
function Dropdown({
  label,
  name,
  options,
  selected,
  disabled,
}: {
  label: string;
  name: string;
  options: string[];
  selected?: string | null;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-300">
        {label}
      </label>
      <select
        name={name}
        defaultValue={selected ?? ""}
        disabled={disabled}
        className="w-full rounded-lg border border-white/10 bg-[#111827] px-4 py-2 text-white disabled:opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
      >
        <option value="" disabled hidden>
          Select {label}
        </option>
        {options.map((option) => (
          <option key={option} value={option} className="text-zinc-300">
            {option.replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </div>
  );
}