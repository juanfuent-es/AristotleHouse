# An artist can have an account: only to sign in, its address is not shown.
# Deleting the account leaves the profile in place.
class LinkArtistsToUsers < ActiveRecord::Migration[8.1]
  def change
    add_reference :artists, :user, type: :uuid, null: true, index: { unique: true }, foreign_key: { on_delete: :nullify }
  end
end
