"use client";

import {
  useId,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type SubmitEvent,
} from "react";
import { play } from "cuelume";
import { TrashIcon } from "@/components/icons/trash";
import { PlusIcon } from "@/components/icons/plus";
import { CheckIcon } from "@/components/icons/check";
import { BankBuildingIcon } from "@/components/icons/bank-building";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { TextInput } from "@/components/ui/text-input";
import { AccountMenu } from "./account-menu";
import { maskAccountNumber } from "@/lib/utils";
import {
  ACCOUNT_NUMBER_LENGTH,
  BANKS,
  CONNECTION_ERROR,
} from "@/data/constants";
import {
  removePayoutAccount,
  savePayoutAccount,
  setAutoPayout,
} from "../actions";
import { EMPTY_PAYOUT_FORM } from "../data";
import type { BankAccount } from "@/types";
import type { FormErrors, FormMode, PayoutAccountCardProps } from "../types";

function validate(values: BankAccount): FormErrors {
  const errors: FormErrors = {};

  if (!values.bank) errors.bank = "Select your bank.";

  if (values.accountNumber.length !== ACCOUNT_NUMBER_LENGTH) {
    errors.accountNumber = `Enter your ${ACCOUNT_NUMBER_LENGTH}-digit account number.`;
  }

  return errors;
}

export function PayoutAccountCard({
  account,
  autoPayout,
  automaticPayoutBlocked,
  identityVerified,
}: PayoutAccountCardProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("add");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [values, setValues] = useState<BankAccount>(EMPTY_PAYOUT_FORM);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const [autoPayoutError, setAutoPayoutError] = useState("");

  // Holds the optimistic switch value until the action's revalidated props
  // land, so the switch never flashes back to the stale value; reverts
  // automatically if the action fails.
  const [autoPayoutShown, setOptimisticAutoPayout] = useOptimistic(
    Boolean(account) && autoPayout,
  );
  const [autoPayoutPending, startAutoPayoutTransition] = useTransition();

  const uid = useId();
  const bankFieldRef = useRef<HTMLSelectElement>(null);
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);

  const clientErrors = validate(values);
  const errors: FormErrors = submitAttempted
    ? { ...clientErrors, ...serverErrors }
    : {};

  function openAdd() {
    setFormMode("add");
    setValues(EMPTY_PAYOUT_FORM);
    setSubmitAttempted(false);
    setServerErrors({});
    setFormOpen(true);
  }

  function openEdit() {
    if (!account) return;
    setFormMode("edit");
    setValues(account);
    setSubmitAttempted(false);
    setServerErrors({});
    setFormOpen(true);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitAttempted(true);
    setServerErrors({});
    if (Object.keys(clientErrors).length > 0 || saving) return;

    setSaving(true);
    const result = await savePayoutAccount({
      bank: values.bank,
      accountNumber: values.accountNumber,
    }).catch(() => ({ errors: { form: CONNECTION_ERROR } }));
    setSaving(false);

    if (result.errors) {
      play("error");
      setServerErrors(result.errors);
      return;
    }

    play("success");
    setFormOpen(false);
  }

  async function confirmDelete() {
    if (removing) return;
    setRemoving(true);
    setRemoveError("");
    const result = await removePayoutAccount().catch(() => ({
      error: CONNECTION_ERROR,
    }));
    setRemoving(false);
    if (result.error) {
      play("error");
      setRemoveError(result.error);
      return;
    }
    setDeleteOpen(false);
  }

  function toggleAutoPayout(enabled: boolean) {
    setAutoPayoutError("");
    startAutoPayoutTransition(async () => {
      setOptimisticAutoPayout(enabled);
      const result = await setAutoPayout(enabled).catch(() => ({
        error: CONNECTION_ERROR,
      }));
      if (result.error) {
        play("error");
        setAutoPayoutError(result.error);
      }
    });
  }

  return (
    <>
      <article className="mt-4 rounded-surface bg-card-bg shadow-surface">
        {account ? (
          <div className="flex items-center justify-between gap-3 px-4.5 py-4">
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-ui-sm text-muted-text">
                <BankBuildingIcon className="size-4.5 shrink-0" />
                Payout account
              </span>
              <strong className="mt-0.5 block text-[15px] font-medium text-main-heading sm:truncate">
                {account.bank} ·{" "}
                <span className="whitespace-nowrap">
                  {maskAccountNumber(account.accountNumber)}
                </span>
                <span className="max-sm:hidden"> · </span>
                <span className="max-sm:mt-0.5 max-sm:block max-sm:truncate max-sm:text-ui-sm max-sm:font-normal max-sm:text-muted-text">
                  {account.accountName}
                </span>
              </strong>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
                {identityVerified && (
                  <CheckIcon className="size-4" aria-hidden="true" />
                )}
                {identityVerified ? "Verified" : "Name checked"}
              </span>
              <AccountMenu
                onEdit={openEdit}
                onRemove={() => {
                  setRemoveError("");
                  setDeleteOpen(true);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-7 text-center">
            <h3 className="text-[15px] font-medium text-main-heading">
              No payout account yet
            </h3>
            <p className="mt-1 max-w-70 text-ui-sm leading-normal text-muted-text">
              Add a bank account so we can send your tips every Friday.
            </p>
            <Button size="sm" className="mt-4" onClick={openAdd}>
              <PlusIcon className="size-4" />
              Add bank account
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-divider px-4.5 py-4">
          <div className="min-w-0">
            <span className="block text-ui-sm text-muted-text">
              Automatic payout
            </span>
            <strong className="mt-0.5 block text-[15px] font-medium text-main-heading">
              {!account
                ? "Add an account to enable"
                : autoPayoutShown
                  ? automaticPayoutBlocked
                    ? "On · paused for now"
                    : "Every Friday · automatic"
                  : "Off · withdraw manually"}
            </strong>
            {autoPayoutError && (
              <p
                role="alert"
                className="mt-1 text-xs text-danger dark:text-red-300">
                {autoPayoutError}
              </p>
            )}
          </div>
          <Switch
            checked={autoPayoutShown}
            onCheckedChange={toggleAutoPayout}
            disabled={!account || autoPayoutPending}
            aria-label="Automatic weekly payout"
          />
        </div>
      </article>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        dismissible={!saving}
        labelledBy={`${uid}-form-title`}
        describedBy={`${uid}-form-desc`}
        initialFocusRef={bankFieldRef}
        className="w-full max-w-105 rounded-[20px] bg-card-bg p-5.5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.4)]">
        <h2
          className="text-xl font-medium tracking-display text-main-heading"
          id={`${uid}-form-title`}>
          {formMode === "add" ? "Add bank account" : "Edit bank account"}
        </h2>
        <p
          className="mt-1.5 text-sm leading-normal text-body-text"
          id={`${uid}-form-desc`}>
          Payouts are sent here automatically. You can keep one account on file.
        </p>

        <form
          className="mt-5 flex flex-col gap-3.5"
          onSubmit={handleSubmit}
          noValidate>
          <Select
            ref={bankFieldRef}
            id={`${uid}-bank`}
            label="Bank"
            placeholder="Select bank"
            value={values.bank}
            error={errors.bank}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                bank: event.target.value,
              }))
            }>
            {BANKS.map(({ name }) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>

          <TextInput
            id={`${uid}-number`}
            label="Account number"
            controlClassName="min-h-12"
            className="tabular-nums"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="10-digit account number"
            maxLength={ACCOUNT_NUMBER_LENGTH}
            value={values.accountNumber}
            error={errors.accountNumber}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                accountNumber: event.target.value
                  .replace(/\D/g, "")
                  .slice(0, ACCOUNT_NUMBER_LENGTH),
              }))
            }
          />

          <p className="text-xs text-muted-text">
            We&apos;ll look up the account holder&apos;s name with your bank.
            Changing this account requires a new identity check.
          </p>

          {errors.form && (
            <p role="alert" className="text-xs text-danger dark:text-red-300">
              {errors.form}
            </p>
          )}

          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              className="min-h-11"
              disabled={saving}
              onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button
              className="min-h-11"
              type="submit"
              loading={saving}
              loadingText="Saving…">
              {formMode === "add" ? "Add account" : "Save changes"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        dismissible={!removing}
        labelledBy={`${uid}-delete-title`}
        describedBy={`${uid}-delete-desc`}
        initialFocusRef={cancelDeleteRef}
        className="w-full max-w-95 rounded-[20px] bg-card-bg p-5.5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.4)]">
        <span
          className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger-soft dark:bg-danger-solid dark:text-[#fff1f1] text-danger"
          aria-hidden="true">
          <TrashIcon className="size-6" />
        </span>
        <h2
          className="mt-4 text-center text-xl font-medium tracking-display text-main-heading"
          id={`${uid}-delete-title`}>
          Remove bank account?
        </h2>
        <p
          className="mt-1.5 text-center text-sm leading-normal text-body-text"
          id={`${uid}-delete-desc`}>
          Payouts will pause until you add a new account. You can add one again
          at any time.
        </p>

        {removeError && (
          <p role="alert" className="mt-3 text-xs text-danger dark:text-red-300">
            {removeError}
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Button
            ref={cancelDeleteRef}
            variant="secondary"
            className="min-h-11"
            disabled={removing}
            onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <button
            className="major-button major-button-danger inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-danger-solid px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="button"
            data-cuelume-press=""
            data-cuelume-release=""
            disabled={removing}
            onClick={confirmDelete}>
            {removing ? "Removing…" : "Remove"}
          </button>
        </div>
      </Modal>
    </>
  );
}
