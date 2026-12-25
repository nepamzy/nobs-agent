import { joinOldAccount } from "@/app/admin/accounts/actions";
import { SavedForm } from "@/components/saved-form";

/** Moves the bookings of a deleted account to the one the same person has now. */
export function JoinAccountForm({ userId }: { userId: string }) {
  return (
    <SavedForm
      action={joinOldAccount}
      button="Move them here"
      busy="Moving"
      done="Done. The old bookings are on this account."
      look="btn-line"
      ask="Move the bookings of that old account to this one? You cannot undo it here."
      clear
    >
      <input type="hidden" name="newUserId" value={userId} />
      <div>
        <label htmlFor="old-account" className="field-label">
          Phone or email of an account of theirs that was deleted
        </label>
        <input id="old-account" name="lookup" required className="input" />
      </div>
    </SavedForm>
  );
}
