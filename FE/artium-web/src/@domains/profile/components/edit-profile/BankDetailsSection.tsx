import { getInputClasses } from "@domains/profile/components/edit-profile/editProfileStyles";
import type { FormValues } from "@domains/profile/types/editProfile";

interface BankDetailsSectionProps {
  formValues: FormValues;
  onUpdateField: (field: keyof FormValues, value: FormValues[keyof FormValues]) => void;
}

export const BankDetailsSection = ({ formValues, onUpdateField }: BankDetailsSectionProps) => {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
        Bank Details
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        Your bank info is only used for payouts and will never be shared.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="bankAccountNumber"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Bank account number
          </label>
          <input
            id="bankAccountNumber"
            value={formValues.bankAccountNumber}
            onChange={(event) => onUpdateField("bankAccountNumber", event.target.value)}
            placeholder="e.g. 0123456789012"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="bankAccountHolder"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Account holder name
          </label>
          <input
            id="bankAccountHolder"
            value={formValues.bankAccountHolder}
            onChange={(event) => onUpdateField("bankAccountHolder", event.target.value)}
            placeholder="e.g. Nguyen Van A"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="bankName"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Bank name
          </label>
          <input
            id="bankName"
            value={formValues.bankName}
            onChange={(event) => onUpdateField("bankName", event.target.value)}
            placeholder="e.g. Vietcombank"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="bankBranch"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Branch
          </label>
          <input
            id="bankBranch"
            value={formValues.bankBranch}
            onChange={(event) => onUpdateField("bankBranch", event.target.value)}
            placeholder="e.g. Ho Chi Minh City Branch"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="bankSwiftCode"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Swift/BIC (international)
          </label>
          <input
            id="bankSwiftCode"
            value={formValues.bankSwiftCode}
            onChange={(event) => onUpdateField("bankSwiftCode", event.target.value)}
            placeholder="e.g. BFTVVNVX"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="bankAddress"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Bank address
          </label>
          <input
            id="bankAddress"
            value={formValues.bankAddress}
            onChange={(event) => onUpdateField("bankAddress", event.target.value)}
            placeholder="e.g. 198 Tran Quang Khai, District 1, HCMC"
            className={getInputClasses()}
          />
        </div>
      </div>
    </section>
  );
};
